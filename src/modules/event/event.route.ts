import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import { authorize } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validateRequest.js";
import * as controller from "./event.controller.js";
import { createEventSchema, getEventsSchema } from "./event.schema.js";

const router = Router();

router.post(
  "/",
  auth,
  authorize("organizer"),
  validate(createEventSchema),
  controller.create,
);

router.get("/", validate(getEventsSchema, "query"), controller.getAll);

export const eventRoutes = router;
