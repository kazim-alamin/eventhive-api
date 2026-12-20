import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import * as controller from "./auth.controller.js";
import { signupSchema } from "./auth.schema.js";

const router = Router();

router.post("/signup", validate({ body: signupSchema }), controller.signup);
router.post("/login", controller.login);

export const authRoutes = router;
