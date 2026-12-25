import { Router } from "express";
import rateLimit from "express-rate-limit";
import { signup, login, getMe } from "../controllers/authController.js";
import {
  signupSchema,
  loginSchema,
  validateBody,
} from "../validators/authValidator.js";
import auth from "../middleware/auth.js";

const router = Router();

// Rate limiter to protect auth endpoints from brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Bohat zyada koshishein ki gayi hain. 15 minute baad dobara koshish karein.",
  },
});

router.post("/signup", authLimiter, validateBody(signupSchema), signup);
router.post("/login", authLimiter, validateBody(loginSchema), login);
router.get("/me", auth, getMe);

export default router;