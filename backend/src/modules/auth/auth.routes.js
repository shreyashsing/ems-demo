import { Router } from "express";
import { signup, login } from "./auth.controller.js";
import { loginLimiter, signupLimiter } from "../../middleware/rateLimiter.middleware.js";

const router = Router();

router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);

export default router;