import { z } from "zod"

const booleanValue = z.preprocess((value) => {
  if (value === "true") return true
  if (value === "false") return false
  return value
}, z.boolean().optional())

const optionalNumber = (schema) =>
  z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined
    }

    if (typeof value === "string") {
      return Number(value)
    }

    return value
  }, schema.optional())

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(120),
    password: z.string().min(1).max(200),
  })
  .strict()

export const inquirySchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().max(25).optional().default(""),
    message: z.string().trim().min(5).max(1000),
  })
  .strict()

export const productSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),

    tagline: z.string().trim().max(160).optional(),

    description: z.string().trim().max(5000).optional(),

    image: z.string().trim().max(500).optional(),

    slug: z.string().trim().max(120).optional(),

    category: z.string().trim().max(80).optional(),

    price: optionalNumber(z.number().finite().min(0).max(1000000000)),

    compareAtPrice: optionalNumber(z.number().finite().min(0).max(1000000000)),

    order: optionalNumber(z.number().int().min(0).max(100000)),

    active: booleanValue,

    featured: booleanValue,

    status: z.enum(["draft", "published"]).optional(),
  })
  .strict()

export const inquiryStatusSchema = z
  .object({
    status: z.enum(["new", "contacted", "done"]),
  })
  .strict()

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: "Invalid request data",
        details: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      })
    }

    req.body = result.data

    next()
  }
}
