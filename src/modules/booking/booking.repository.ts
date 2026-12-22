
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

export interface CreateBookingData {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
}

export const createBooking = async (data: CreateBookingData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock event row to prevent simultaneous overbooking
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [data.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    // Organizer cannot book own event
    if (Number(event.organizer_id) === data.attendee_id) {
      throw new AppError(
        "Organizer cannot book their own event",
        403
      );
    }

    // Check whether event date has passed
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("Cannot book a past event", 400);
    }

    // Check available seats
    if (event.available_seats < data.tickets_booked) {
      throw new AppError("Not enough available seats", 400);
    }

    const totalPrice =
      Number(event.price) * data.tickets_booked;

    // Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [data.tickets_booked, data.event_id]
    );

    // Insert booking
    const bookingResult = await client.query(
      `INSERT INTO bookings
       (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [
        data.event_id,
        data.attendee_id,
        data.tickets_booked,
        totalPrice,
      ]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getUserBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
       b.*,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );

  return result.rows;
};

export const cancelBooking = async (
  bookingId: number,
  userId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock booking
    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    // Check booking ownership
    if (Number(booking.attendee_id) !== userId) {
      throw new AppError(
        "You are not allowed to cancel this booking",
        403
      );
    }

    // Check booking status
    if (booking.status === "cancelled") {
      throw new AppError("Booking already cancelled", 409);
    }

    // Lock event and check event date
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        "Cannot cancel booking after event date",
        400
      );
    }

    // Update booking status
    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // Return tickets to available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updatedBooking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
