
import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError";

const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.coerce.date(),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int().positive("Total seats must be greater than 0"),
  price: z.number().min(0, "Price cannot be negative"),
});

const updateEventSchema = createEventSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required for update",
  }
);

const validate = (schema: typeof createEventSchema | typeof updateEventSchema) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      next(new AppError("Validation failed", 400, errors));
      return;
    }

    req.body = result.data;
    next();
  };
};

export const validateCreateEvent = validate(createEventSchema);
export const validateUpdateEvent = validate(updateEventSchema);

export const validateEventId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    next(new AppError("Invalid event ID", 400));
    return;
  }

  next();
};
