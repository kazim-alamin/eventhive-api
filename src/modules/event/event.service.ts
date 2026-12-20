import { pool } from "../../db/index.js";
import { CreateEventInput } from "./event.schema.js";
import { EventRow } from "./event.types.js";

export const createEvent = async (
  data: CreateEventInput,
  organizerId: string,
) => {
  const query = `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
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

  const result = await pool.query(query, values);

  return result.rows[0] as EventRow;
};
