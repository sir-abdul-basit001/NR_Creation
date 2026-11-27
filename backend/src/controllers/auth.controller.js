import { loginAdmin } from "../services/auth.service.js"

export async function login(req, res) {
  const result = await loginAdmin(req.body.email, req.body.password)

  res.status(200).json({
    success: true,
    ...result,
  })
}

export function logout(req, res) {
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  })
}

export function currentAdmin(req, res) {
  res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      email: req.admin.email,
      role: req.admin.role,
    },
  })
}
