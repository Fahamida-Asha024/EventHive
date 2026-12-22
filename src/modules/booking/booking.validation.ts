
import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError";

const createBookingSchema = z.object({
  event_id: z.number().int().positive("Invalid event ID"),
  tickets_booked: z.number().int().positive(
    "Tickets booked must be greater than 0"
  ),
});

export const validateCreateBooking = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const result = createBookingSchema.safeParse(req.body);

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

export const validateBookingId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    next(new AppError("Invalid booking ID", 400));
    return;
  }

  next();
};
