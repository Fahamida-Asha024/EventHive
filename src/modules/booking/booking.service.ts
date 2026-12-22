
import {
  createBooking as createBookingRepository,
  getUserBookings,
  cancelBooking as cancelBookingRepository,
} from "./booking.repository";

export const bookEvent = async (
  eventId: number,
  userId: number,
  ticketsBooked: number
) => {
  return createBookingRepository({
    event_id: eventId,
    attendee_id: userId,
    tickets_booked: ticketsBooked,
  });
};

export const getMyBookings = async (userId: number) => {
  return getUserBookings(userId);
};

export const cancelMyBooking = async (
  bookingId: number,
  userId: number
) => {
  return cancelBookingRepository(bookingId, userId);
};
