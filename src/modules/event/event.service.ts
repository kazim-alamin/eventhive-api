import { pool } from "../../db/index.js";
import {
  CreateEventInput,
  GetEventById,
  GetEventsQuery,
} from "./event.schema.js";
import { EventRow } from "./event.types.js";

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
