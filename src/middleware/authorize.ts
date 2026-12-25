import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, "Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        403,
        "You don't have permission to access this resource",
      );
    }

    next();
  };
};
