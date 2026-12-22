
import { Router } from "express";

import {
  createBookingController,
  getMyBookingsController,
  cancelBookingController,
} from "./booking.controller";

import {
  validateCreateBooking,
  validateBookingId,
} from "./booking.validation";

import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

// Create booking
router.post(
  "/",
  authenticate,
  validateCreateBooking,
  createBookingController
);

// Get logged-in user's bookings
router.get(
  "/",
  authenticate,
  getMyBookingsController
);

// Cancel booking
router.patch(
  "/:id/cancel",
  authenticate,
  validateBookingId,
  cancelBookingController
);

export default router;
