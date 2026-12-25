import { Router } from "express";
import { validate } from "../../middleware/validateRequest.js";
import * as controller from "./auth.controller.js";
import { loginSchema, signupSchema } from "./auth.schema.js";

const router = Router();

router.post("/signup", validate(signupSchema), controller.signup);
router.post("/login", validate(loginSchema), controller.login);

export const authRoutes = router;
