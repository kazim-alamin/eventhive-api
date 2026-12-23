import { readFile } from "fs/promises";
import { Pool, PoolClient } from "pg";
import config from "../config/index.js";

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
});

export const withTransaction = async <T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await fn(client);

    await client.query("COMMIT");

    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);

    throw err;
  } finally {
    client.release();
  }
};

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
  }
};
