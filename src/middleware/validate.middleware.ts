import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError, type FieldError } from "../utils/AppError.js";

type Schemas = { body?: ZodType; params?: ZodType; query?: ZodType };

export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, res, next) => {
    const errors: FieldError[] = [];

    const run = (schema: ZodType | undefined, input: unknown) => {
      if (!schema) return undefined;
      const result = schema.safeParse(input);

      if (result.success) return result.data;

      for (const issue of result.error.issues) {
        errors.push({
          field: issue.path.map(String).join(".") || "body",
          message: issue.message,
        });
      }
      return undefined;
    };

    const body = run(schemas.body, req.body ?? {});
    const query = run(schemas.query, req.query);

    run(schemas.params, req.params);

    if (errors.length > 0) {
      return next(new AppError(400, "Validation Error", errors));
    }

    if (body !== undefined) req.body = body;

    if (query !== undefined) res.locals.query = query;

    next();
  };
