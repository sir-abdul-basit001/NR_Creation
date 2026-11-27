import mongoose from "mongoose"
import ApiError from "../utils/ApiError.js"
import { env } from "../config/env.js"

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  let statusCode = error.statusCode || 500
  let message = error.message || "Internal server error"
  let details = error.details || undefined

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400
    message = "Validation failed"
    details = Object.values(error.errors).map((item) => item.message)
  }

  if (error instanceof mongoose.Error.CastError) {
    statusCode = 400
    message = "Invalid resource identifier"
  }

  if (error.code === 11000) {
    statusCode = 409
    message = "A record with this information already exists"
  }

  if (error.name === "ZodError") {
    statusCode = 400
    message = "Invalid request data"
    details = error.issues.map((item) => ({
      field: item.path.join("."),
      message: item.message,
    }))
  }

  if (statusCode >= 500) {
    console.error(error)
    message = "Internal server error"
  }

  const response = {
    success: false,
    error: message,
  }

  if (details) response.details = details

  if (!env.IS_PRODUCTION && statusCode >= 500) {
    response.stack = error.stack
  }

  res.status(statusCode).json(response)
}
