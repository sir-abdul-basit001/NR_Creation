import mongoose from "mongoose"

import Media from "../models/Media.js"
import Product from "../models/Product.js"
import Post from "../models/Post.js"

import {
  uploadImage,
  deleteCloudinaryImage,
} from "../services/cloudinary.service.js"

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function cleanFolder(value) {
  return (
    String(value || "nr-creation")
      .trim()
      .replace(/[^a-zA-Z0-9/_-]/g, "")
      .slice(0, 100) || "nr-creation"
  )
}

export async function getMedia(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
  const search = String(req.query.search || "").trim()
  const folder = String(req.query.folder || "").trim()

  const filter = {}

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i")

    filter.$or = [{ filename: regex }, { alt: regex }, { folder: regex }]
  }

  if (folder) {
    filter.folder = folder
  }

  const [items, total, folders] = await Promise.all([
    Media.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Media.countDocuments(filter),

    Media.distinct("folder"),
  ])

  res.json({
    items,
    folders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  })
}

export async function uploadMedia(req, res) {
  const files = req.files || []

  if (!files.length) {
    return res.status(400).json({
      message: "Select at least one image.",
    })
  }

  const folder = cleanFolder(req.body.folder)
  const uploadedItems = []
  const uploadedPublicIds = []

  try {
    for (const file of files) {
      const result = await uploadImage(file.buffer, folder)

      uploadedPublicIds.push(result.public_id)

      const media = await Media.create({
        url: result.secure_url,
        publicId: result.public_id,
        filename: file.originalname,
        alt: "",
        format: result.format,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
        folder,
      })

      uploadedItems.push(media)
    }

    return res.status(201).json({
      message: "Images uploaded successfully.",
      items: uploadedItems,
    })
  } catch (error) {
    // Remove Cloudinary files if saving metadata fails.
    await Promise.allSettled(uploadedPublicIds.map(deleteCloudinaryImage))

    await Media.deleteMany({
      publicId: { $in: uploadedPublicIds },
    })

    throw error
  }
}

export async function updateMedia(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid media ID.",
    })
  }

  const media = await Media.findById(req.params.id)

  if (!media) {
    return res.status(404).json({
      message: "Media item not found.",
    })
  }

  if (req.body.filename !== undefined) {
    media.filename = String(req.body.filename).trim().slice(0, 180)
  }

  if (req.body.alt !== undefined) {
    media.alt = String(req.body.alt).trim().slice(0, 200)
  }

  if (req.body.folder !== undefined) {
    media.folder = cleanFolder(req.body.folder)
  }

  await media.save()

  res.json({
    message: "Media details updated.",
    media,
  })
}

export async function deleteMedia(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid media ID.",
    })
  }

  const media = await Media.findById(req.params.id)

  if (!media) {
    return res.status(404).json({
      message: "Media item not found.",
    })
  }

  const publicId = media.publicId
  const url = media.url

  const checks = [
    Product.exists({
      $or: [{ "images.publicId": publicId }, { image: url }],
    }),

    Post.exists({
      "coverImage.publicId": publicId,
    }),
  ]

  // Add your Collection and Gallery models to this list
  // when their schemas and image fields are in place.

  const [productUsage, postUsage] = await Promise.all(checks)

  if (productUsage || postUsage) {
    return res.status(409).json({
      message: "This image is in use. Remove its references first.",
    })
  }

  // Delete the Cloudinary file before deleting its database record.
  const result = await deleteCloudinaryImage(publicId)

  if (result?.result === "not found") {
    // The Cloudinary file is already absent, so the metadata can be removed.
  }

  await media.deleteOne()

  res.json({
    message: "Image deleted successfully.",
  })
}
