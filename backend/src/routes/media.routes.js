import express from "express"

import { protect } from "../middleware/auth.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadImages } from "../middleware/upload.middleware.js"

import {
  getMedia,
  uploadMedia,
  updateMedia,
  deleteMedia,
} from "../controllers/media.controller.js"

const router = express.Router()

router.use(protect)

router.get("/", asyncHandler(getMedia))
router.post("/", uploadImages, asyncHandler(uploadMedia))
router.patch("/:id", asyncHandler(updateMedia))
router.delete("/:id", asyncHandler(deleteMedia))

export default router
