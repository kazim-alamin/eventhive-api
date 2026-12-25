import { pool, withTransaction } from "../../db/index.js";
import { AppError } from "../../utils/AppError.js";
import { CreateBookingInput } from "./booking.schema.js";

export const createBooking = async (
  attendeeId: string,
  data: CreateBookingInput,
) =>
  withTransaction(async (client) => {
    // Find and lock the event.
    const eventResult = await client.query(
      `
        SELECT id, organizer_id, date, available_seats, (date <= NOW()) AS has_passed
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [data.event_id],
    );

    // Check if the event exists.
    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found.");
    }

    const event = eventResult.rows[0];

    // Prevent organizers from booking their own events.
    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "You can not book your own event.");
    }

    // Check if the event has already passed.
    if (event.has_passed) {
      throw new AppError(400, "Event has already passed");
    }

    // Check available seats.
    if (event.available_seats < data.tickets_booked) {
      throw new AppError(400, "Insufficient available seats");
    }

    // Decrease available seats.
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1,
            updated_at = NOW()
        WHERE id = $2
      `,
      [data.tickets_booked, data.event_id],
    );

    // Create the booking.
    const bookingResult = await client.query(
      `
        INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
        )
        SELECT id, $2, $3::int, price * $3::int, 'confirmed'
        FROM events
        WHERE id = $1
        RETURNING *
      `,
      [data.event_id, attendeeId, data.tickets_booked],
    );

    return {
      status: 201,
      data: bookingResult.rows[0],
    };
  });

export const getUserBookings = async (userId: string) => {
  const query = `
    SELECT
      b.id,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
  `;

  const result = await pool.query<{
    id: string;
    event_id: string;
    event_title: string;
    event_date: Date;
    event_location: string;
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: Date;
  }>(query, [userId]);

  return result.rows.map((booking) => ({
    id: booking.id,
    event: {
      id: booking.event_id,
      title: booking.event_title,
      date: booking.event_date.toISOString(),
      location: booking.event_location,
    },
    tickets_booked: booking.tickets_booked,
    total_price: booking.total_price,
    status: booking.status,
    created_at: booking.created_at.toISOString(),
  }));
};

export const cancelBooking = async (bookingId: string, attendeeId: string) =>
  withTransaction(async (client) => {
    // Find the booking to get its event_id
    const initialBooking = await client.query(
      `SELECT event_id
       FROM bookings
       WHERE id = $1`,
      [bookingId],
    );

    if (initialBooking.rows.length === 0) {
      throw new AppError(404, "Booking not found.");
    }

    const eventId = initialBooking.rows[0].event_id;

    // Lock the event and check if it has passed
    const eventResult = await client.query(
      `SELECT (date <= NOW()) AS has_passed
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Booking not found.");
    }

    // Find and lock the booking
    const bookingResult = await client.query(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found.");
    }

    const booking = bookingResult.rows[0];

    // Check booking ownership
    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not allowed to cancel this booking.");
    }

    // Check if booking is already cancelled
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled.");
    }

    // Check if the event has passed
    if (eventResult.rows[0].has_passed) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started.",
      );
    }

    // Update booking status
    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    // Return tickets to available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, eventId],
    );

    return {
      status: 200,
      message: "Booking cancelled successfully",
      data: updatedBooking.rows[0],
    };
  });
