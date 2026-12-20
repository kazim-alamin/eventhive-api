import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.middleware.js";
import * as controller from "./event.controller.js";
import { createEventSchema } from "./event.schema.js";
import { authorize } from "../../middleware/authorize.js";

const router = Router();

router.post("/", auth, authorize('organizer'), validate(createEventSchema), controller.create);

export const eventRoutes = router;
