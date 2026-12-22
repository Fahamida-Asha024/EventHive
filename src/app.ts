
import express, { Application, Request, Response, NextFunction } from "express";

import authRoutes from "./modules/auth/auth.route";
import eventRoutes from "./modules/event/event.route";
import bookingRoutes from "./modules/booking/booking.route";

import { AppError } from "./utils/AppError";
import { globalErrorHandler } from "./middleware/error.middleware";

const app: Application = express();

// Parse JSON request body
app.use(express.json());

// Home route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// Handle unknown routes
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError("API route not found", 404));
});

// Centralized error handler (must be last)
app.use(globalErrorHandler);

export default app;
