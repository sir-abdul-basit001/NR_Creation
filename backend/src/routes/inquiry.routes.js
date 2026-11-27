import { Router } from "express"
import rateLimit from "express-rate-limit"
import { asyncHandler } from "../utils/asyncHandler.js"
import { protect } from "../middleware/auth.js"
import { validate } from "../validators/schemas.js"

import { inquirySchema, inquiryStatusSchema } from "../validators/schemas.js"

import {
  createInquiry,
  getInquiries,
  updateInquiry,
  deleteInquiry,
  validateInquiryId,
} from "../controllers/inquiry.controller.js"

const router = Router()

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many inquiries. Please try again later.",
  },
})

router.post(
  "/",
  inquiryLimiter,
  validate(inquirySchema),
  asyncHandler(createInquiry),
)

router.get("/admin", protect, asyncHandler(getInquiries))

router.patch(
  "/admin/:id",
  protect,
  validateInquiryId,
  validate(inquiryStatusSchema),
  asyncHandler(updateInquiry),
)

router.delete(
  "/admin/:id",
  protect,
  validateInquiryId,
  asyncHandler(deleteInquiry),
)

export default router
