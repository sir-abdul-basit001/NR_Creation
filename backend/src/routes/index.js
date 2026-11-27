import { Router } from "express"
import mongoose from "mongoose"

import authRoutes from "./auth.routes.js"
import mediaRoutes from "./media.routes.js"
import postRoutes from "./post.routes.js"

import { protect } from "../middleware/auth.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadImages } from "../middleware/upload.middleware.js"

import {
  validate,
  productSchema,
  inquirySchema,
  inquiryStatusSchema,
} from "../validators/schemas.js"

import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  getPublicProducts,
} from "../controllers/product.controller.js"

import {
  createInquiry,
  getInquiries,
  updateInquiry,
  deleteInquiry,
} from "../controllers/inquiry.controller.js"

const router = Router()

// Check API status
router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "NR CREATION API is running",
  })
})

// Authentication routes
router.use("/auth", authRoutes)

// Public product routes
router.get("/products", asyncHandler(getPublicProducts))

// Public inquiry route
router.post("/inquiries", validate(inquirySchema), asyncHandler(createInquiry))

// Validate MongoDB document IDs
const validateProductId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    })
  }

  next()
}

const validateInquiryId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    })
  }

  next()
}

// Protect all admin routes
router.use("/admin", protect)

// Admin product routes
router.get("/admin/products", asyncHandler(getAdminProducts))

router.post(
  "/admin/products",
  uploadImages,
  validate(productSchema),
  asyncHandler(createProduct),
)

router.put(
  "/admin/products/:id",
  validateProductId,
  uploadImages,
  validate(productSchema),
  asyncHandler(updateProduct),
)

router.delete(
  "/admin/products/:id",
  validateProductId,
  asyncHandler(deleteProduct),
)

router.delete(
  "/admin/products/:id/images/:imageId",
  validateProductId,
  asyncHandler(deleteProductImage),
)

// Admin inquiry routes
router.get("/admin/inquiries", asyncHandler(getInquiries))

router.patch(
  "/admin/inquiries/:id",
  validateInquiryId,
  validate(inquiryStatusSchema),
  asyncHandler(updateInquiry),
)

router.delete(
  "/admin/inquiries/:id",
  validateInquiryId,
  asyncHandler(deleteInquiry),
)

// Media library routes
router.use("/media", mediaRoutes)

// Blog and promotional post routes
router.use("/posts", postRoutes)

export default router
