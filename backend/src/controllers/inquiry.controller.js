import mongoose from "mongoose"
import Inquiry from "../models/Inquiry.js"
import ApiError from "../utils/ApiError.js"

export async function createInquiry(req, res) {
  const inquiry = await Inquiry.create(req.body)

  res.status(201).json({
    success: true,
    message: "Your inquiry has been received",
    inquiryId: inquiry._id,
  })
}

export async function getInquiries(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50))

  const [inquiries, total] = await Promise.all([
    Inquiry.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Inquiry.countDocuments(),
  ])

  res.json({
    inquiries,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  })
}

export async function updateInquiry(req, res) {
  const inquiry = await Inquiry.findByIdAndUpdate(
    req.params.id,
    { $set: { status: req.body.status } },
    { new: true, runValidators: true },
  )

  if (!inquiry) {
    throw ApiError.notFound("Inquiry not found")
  }

  res.json(inquiry)
}

export async function deleteInquiry(req, res) {
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id)

  if (!inquiry) {
    throw ApiError.notFound("Inquiry not found")
  }

  res.json({
    success: true,
    message: "Inquiry deleted successfully",
  })
}

export function validateInquiryId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      error: "Invalid inquiry ID",
    })
  }

  next()
}
