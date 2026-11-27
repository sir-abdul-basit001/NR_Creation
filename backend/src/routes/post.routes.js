import express from "express"
import { protect } from "../middleware/auth.middleware.js"

import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadSingleImage } from "../middleware/upload.middleware.js"

import {
  getPublicPosts,
  getAdminPosts,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/post.controller.js"

const router = express.Router()

router.get("/", asyncHandler(getPublicPosts))

router.get("/admin", protect, asyncHandler(getAdminPosts))
router.post("/admin", protect, uploadSingleImage, asyncHandler(createPost))
router.patch("/admin/:id", protect, uploadSingleImage, asyncHandler(updatePost))
router.delete("/admin/:id", protect, asyncHandler(deletePost))

export default router
