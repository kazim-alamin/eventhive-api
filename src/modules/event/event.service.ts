import { pool, withTransaction } from "../../db/index.js";
import { AppError } from "../../utils/AppError.js";
import { AuthUser } from "../auth/auth.types.js";
import {
  CreateEventInput,
  GetEventById,
  GetEventsQuery,
  UpdateEventInput,
} from "./event.schema.js";
import { EventRow } from "./event.types.js";

// Create Event
export const createEvent = async (
  data: CreateEventInput,
  organizerId: string,
) => {
  let sql = `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) 
    RETURNING *`;

  const values = [
    data.title,
    data.description,
    data.category,
    data.date,
    data.location,
    data.total_seats,
    data.price,
    organizerId,
  ];

  const result = await pool.query(sql, values);

  return result.rows[0] as EventRow;
};

// Get all events
export const getAllEvents = async (query: GetEventsQuery) => {
  const { search } = query;

  let sql = `SELECT * FROM events`;
  const values: string[] = [];

  if (search) {
    sql += ` WHERE title ILIKE $1 OR description ILIKE $1`;

    values.push(`%${search}%`);
  }

  sql += ` ORDER BY created_at DESC`;

  const result = await pool.query(sql, values);

  return result.rows;
};

// Get single event
export const getEventById = async (id: GetEventById) => {
  let sql = `
    SELECT 
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at 
    FROM events e 
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1 LIMIT 1
  `;

  const result = await pool.query(sql, [id]);

  return result.rows[0] ?? null;
};

// Update event
const UPDATABLE_COLUMNS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

export const updateEvent = async (
  eventId: string,
  user: AuthUser,
  input: UpdateEventInput,
) =>
  withTransaction(async (client) => {
    // Load the event and lock its row
    const found = await client.query<EventRow>(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );

    const event = found.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found.");
    }

    // Authorize user
    if (event.organizer_id !== user.userId) {
      throw new AppError(403, "You can only update events you created.");
    }

    // Seat adjustment
    let availableSeats: number | undefined;

    if (input.total_seats !== undefined) {
      const soldResult = await client.query<{ sold: number }>(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings 
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId],
      );

      const sold = soldResult.rows[0].sold;
      availableSeats = input.total_seats - sold;

      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be lower than tickets already sold",
          [
            {
              field: "total_seats",
              message: `Must be at least ${sold} (tickets already sold)`,
            },
          ],
        );
      }
    }

    // Build the SET part
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const column of UPDATABLE_COLUMNS) {
      const value = input[column];

      if (value !== undefined) {
        values.push(value);

        sets.push(`${column} = $${values.length}`);
      }
    }

    if (availableSeats !== undefined) {
      values.push(availableSeats);

      sets.push(`available_seats = $${values.length}`);
    }

    sets.push("updated_at = NOW()");

    values.push(eventId);

    // Update
    const updated = await client.query<EventRow>(
      `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values,
    );

    return updated.rows[0];
  });

// Delete Event
export const deleteEvent = async (id: string, organizerId: string) =>
  withTransaction(async (client) => {
    const eventResult = await client.query(
      `
        SELECT id, organizer_id
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found.");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You can only delete events you created.");
    }

    const bookingResult = await client.query(
      `
        SELECT EXISTS (
          SELECT 1
          FROM bookings
          WHERE event_id = $1
            AND status = 'confirmed'
        ) AS has_confirmed_bookings
      `,
      [id],
    );

    const hasBookings = bookingResult.rows[0].has_confirmed_bookings;

    if (hasBookings) {
      throw new AppError(400, "This event has confirmed bookings.");
    }

    await client.query(`DELETE FROM events WHERE id = $1`, [id]);

    return { status: 200 };
  });
