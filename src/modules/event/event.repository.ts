
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

export interface CreateEventData {
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}

export interface UpdateEventData {
  title?: string;
  description?: string;
  category?: string;
  date?: Date;
  location?: string;
  total_seats?: number;
  price?: number;
}

export const createEvent = async (data: CreateEventData) => {
  const result = await pool.query(
    `INSERT INTO events
    (title, description, category, date, location,
     total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      data.organizer_id,
    ]
  );

  return result.rows[0];
};

export const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );

    return result.rows;
  }

  const result = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC"
  );

  return result.rows;
};

export const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
       e.*,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  return result.rows[0] || null;
};

export const updateEvent = async (
  id: number,
  data: UpdateEventData
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const fields: string[] = [];
    const values: unknown[] = [];
    let index = 1;

    const allowedFields: (keyof UpdateEventData)[] = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        fields.push(`${field} = $${index}`);
        values.push(data[field]);
        index++;
      }
    }

    if (data.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
      );

      const sold = Number(soldResult.rows[0].sold);

      if (data.total_seats < sold) {
        throw new AppError(
          "Total seats cannot be less than already booked tickets",
          400
        );
      }

      fields.push(`available_seats = $${index}`);
      values.push(data.total_seats - sold);
      index++;
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");

    values.push(id);

    const result = await client.query(
      `UPDATE events
       SET ${fields.join(", ")}
       WHERE id = $${index}
       RETURNING *`,
      values
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const deleteEvent = async (id: number): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT id FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const bookingResult = await client.query(
      `SELECT id FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
       LIMIT 1`,
      [id]
    );

    if (bookingResult.rows.length > 0) {
      throw new AppError(
        "Cannot delete event with confirmed bookings",
        400
      );
    }

    await client.query(
      "DELETE FROM events WHERE id = $1",
      [id]
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
