
import { Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";

import {
  bookEvent,
  getMyBookings,
  cancelMyBooking,
} from "./booking.service";

export const createBookingController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const booking = await bookEvent(
    req.body.event_id,
    req.user!.id,
    req.body.tickets_booked
  );

  res.status(201).json({
    success: true,
    message: "Booking successful",
    data: booking,
  });
};

export const getMyBookingsController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const bookings = await getMyBookings(req.user!.id);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const cancelBookingController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const booking = await cancelMyBooking(
    Number(req.params.id),
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};
