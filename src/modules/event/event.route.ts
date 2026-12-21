import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import { authorize } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validateRequest.js";
import * as controller from "./event.controller.js";
import {
  createEventSchema,
  getEventByIdSchema,
  getEventsSchema,
} from "./event.schema.js";

const router = Router();

router.post(
  "/",
  auth,
  authorize("organizer"),
  validate(createEventSchema),
  controller.create,
);

router.get("/", validate(getEventsSchema, "query"), controller.getAll);

router.get(
  "/:id",
  validate(getEventByIdSchema, "params"),
  controller.getSingle,
);

export const eventRoutes = router;
