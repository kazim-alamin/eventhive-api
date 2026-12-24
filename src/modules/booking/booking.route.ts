import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validateRequest.js";
import { bookEvent } from "./booking.controller.js";
import { createBookingSchema } from "./booking.schema.js";

const router = Router();

router.post("/", auth, validate(createBookingSchema), bookEvent);

export const bookingRoutes = router;
