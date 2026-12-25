import type { NextFunction, Request, Response } from "express";
import { pool } from "../db/index.js";
import { Role } from "../modules/auth/auth.types.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/token.js";

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(401, "Authentication required");
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : authHeader.trim();

  if (!token) {
    throw new AppError(401, "Invalid authorization header");
  }

  let decodedUser: ReturnType<typeof verifyAccessToken>;

  try {
    decodedUser = verifyAccessToken(token);
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }

  const result = await pool.query<{ role: Role }>(
    `SELECT role FROM users WHERE id = $1`,
    [decodedUser.id],
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid or expired token");
  }

  req.user = {
    ...decodedUser,
    role: user.role,
  };

  next();
};
