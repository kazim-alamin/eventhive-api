import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

export const validate = (
  schema: ZodType,
  source: "body" | "query" | "params" = "body",
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    // console.log(result);

    if (!result.success) {
      return next(new AppError(400, "Validation failed!"));
    }

    res.locals.validated = result.data;

    if (source === "body") {
      req.body = result.data;
    }

    next();
  };
};
