import { readFile } from "fs/promises";
import { Pool } from "pg";
import config from "../config/index.js";

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
});

export const initDB = async () => {
  try {
    const sql = await readFile(
      new URL("./schema.sql", import.meta.url),
      "utf8",
    );

    await pool.query(sql);

    console.log("Database connected!!");
  } catch (error) {
    console.log(error);
    
  } finally {
    await pool.end();
  }
};
