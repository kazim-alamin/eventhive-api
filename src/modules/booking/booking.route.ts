import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validateRequest.js";
import {
  bookEventController,
  cancelBookingController,
  getUserBookingsController,
} from "./booking.controller.js";
import { cancelBookingSchema, createBookingSchema } from "./booking.schema.js";

const router = Router();

router.post("/", auth, validate(createBookingSchema), bookEventController);

router.get("/", auth, getUserBookingsController);

router.patch(
  "/:id/cancel",
  auth,
  validate(cancelBookingSchema, "params"),
  cancelBookingController,
);

export const bookingRoutes = router;
