import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

import type { NextFunction, Request, Response } from "express";

export const validate = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    // console.log(result.error);

    if (!result.success) {
      return next(new AppError(400, "Validation failed"));
    }

    req.body = result.data;

    next();
  };
};
