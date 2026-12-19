import { Pool } from "pg";
import config from "../config/index.js";

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
});

console.log(pool);

export const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        name VARCHAR(100) NOT NULL CHECK (char_length(btrim(name)) > 0),
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

    console.log("Database connected!!");
  } catch (error) {
    console.log(error);
  }
};
