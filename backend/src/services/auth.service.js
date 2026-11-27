import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import Admin from "../models/Admin.js"
import { env } from "../config/env.js"
import ApiError from "../utils/ApiError.js"

export async function loginAdmin(email, password) {
  const admin = await Admin.findOne({
    email: email.toLowerCase(),
  }).select("+hash")

  const valid = admin ? await bcrypt.compare(password, admin.hash) : false

  if (!valid) {
    throw ApiError.unauthorized("Invalid email or password")
  }

  const token = jwt.sign(
    {
      id: admin._id.toString(),
      role: admin.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: "8h",
      algorithm: "HS256",
      issuer: "nr-creation",
      audience: "nr-creation-admin",
    },
  )

  return {
    token,
    admin: {
      id: admin._id,
      email: admin.email,
      role: admin.role,
    },
  }
}
