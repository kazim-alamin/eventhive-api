import { pool } from "../../db/index.js";
import { hashPassword } from "../../utils/password.js";
import type { PublicUser, SignupInput, UserRow } from "./auth.types.js";

export const findUserByEmail = async (email: string) => {
  const sql = "SELECT * FROM users WHERE lower(email) = lower($1)";
  const values = [email];

  const { rows } = await pool.query<UserRow>(sql, values);

  return rows[0] ?? null;
};

export const createUser = async (data: SignupInput) => {
  const passwordHash = await hashPassword(data.password);

  const sql = `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`;

  const values = [data.name, data.email, passwordHash, data.role];

  try {
    const { rows } = await pool.query<PublicUser>(sql, values);
    return rows[0];
  } catch (error) {
    throw error;
  }
};
