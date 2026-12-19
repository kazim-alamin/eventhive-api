import { pool } from "../../db/index.js";
import type { PublicUser, UserRow } from "./auth.types.js";

export const findByEmail = async (email: string) => {
  const { rows } = await pool.query<UserRow>(
    "SELECT * FROM users WHERE lower(email) = lower($1)",
    [email],
  );
  return rows[0] ?? null;
};

export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
  role: string;
}) => {
  const { rows } = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [data.name, data.email, data.password, data.role],
  );

  return rows[0];
};
