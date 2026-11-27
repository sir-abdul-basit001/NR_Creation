import jwt from "jsonwebtoken"
import Admin from "../models/Admin.js"
import { env } from "../config/env.js"
import ApiError from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization

  if (!authorization?.startsWith("Bearer ")) {
    throw ApiError.unauthorized()
  }

  const token = authorization.slice(7).trim()

  if (!token) {
    throw ApiError.unauthorized()
  }

  let decoded

  try {
    decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "nr-creation",
      audience: "nr-creation-admin",
    })
  } catch {
    throw ApiError.unauthorized("Invalid or expired session")
  }

  if (!decoded.id) {
    throw ApiError.unauthorized("Invalid admin session")
  }

  const admin = await Admin.findById(decoded.id).select("_id email role")

  if (!admin) {
    throw ApiError.unauthorized("Admin account not found")
  }

  req.admin = admin

  next()
})
