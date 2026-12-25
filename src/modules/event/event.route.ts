import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import { authorize } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validateRequest.js";
import * as controller from "./event.controller.js";
import {
  createEventSchema,
  getEventByIdSchema,
  getEventsSchema,
  updateEventSchema,
} from "./event.schema.js";

const router = Router();

// Create
router.post(
  "/",
  auth,
  authorize("organizer"),
  validate(createEventSchema),
  controller.create,
);

// Get All
router.get("/", validate(getEventsSchema, "query"), controller.getAll);

// Get Single
router.get(
  "/:id",
  validate(getEventByIdSchema, "params"),
  controller.getSingle,
);

// Update
router.patch(
  "/:id",
  auth,
  authorize("organizer"),
  validate(getEventByIdSchema, "params"),
  validate(updateEventSchema),
  controller.updateEventController,
);

// Delete
router.delete(
  "/:id",
  auth,
  authorize("organizer"),
  validate(getEventByIdSchema, "params"),
  controller.deleteEventController,
);
export const eventRoutes = router;
