import express from "express"
import { protect } from "../middleware/auth.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadImages } from "../middleware/upload.middleware.js"

import {
  getPublicProducts,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
} from "../controllers/product.controller.js"

const router = express.Router()

router.get("/", asyncHandler(getPublicProducts))

router.get("/admin", protect, asyncHandler(getAdminProducts))
router.post("/admin", protect, uploadImages, asyncHandler(createProduct))
router.patch("/admin/:id", protect, uploadImages, asyncHandler(updateProduct))
router.delete("/admin/:id", protect, asyncHandler(deleteProduct))

router.delete(
  "/admin/:id/images/:imageId",
  protect,
  asyncHandler(deleteProductImage),
)

export default router
