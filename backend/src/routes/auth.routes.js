import { Router } from "express"
import rateLimit from "express-rate-limit"
import { login, logout, currentAdmin } from "../controllers/auth.controller.js"
import { protect } from "../middleware/auth.js"
import { validate } from "../validators/schemas.js"
import { loginSchema } from "../validators/schemas.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many login attempts. Try again later.",
  },
})

router.post("/login", loginLimiter, validate(loginSchema), asyncHandler(login))

router.post("/logout", protect, logout)

router.get("/me", protect, currentAdmin)

export default router
