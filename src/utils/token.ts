import "dotenv/config";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import config from "../config/index.js";
import { Role } from "../modules/auth/auth.types.js";

export interface AccessTokenPayload extends JwtPayload {
  id: string;
  role: Role;
}

export const generateAccessToken = (payload: { id: string; role: Role }) => {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, config.JWT_SECRET);

  if (
    typeof decoded === "string" ||
    typeof decoded.id !== "string" ||
    (decoded.role !== "attendee" && decoded.role !== "organizer")
  ) {
    throw new Error("Invalid access token");
  }

  return decoded as AccessTokenPayload;
};
