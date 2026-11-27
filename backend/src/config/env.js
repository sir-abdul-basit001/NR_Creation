import "dotenv/config"
import { z } from "zod"

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  MONGO_URI: z.string().min(1),

  JWT_SECRET: z.string().min(32),

  CLIENT_URL: z.string().default("http://localhost:5173"),

  TRUST_PROXY: z.enum(["true", "false"]).default("false"),

  ADMIN_EMAIL: z.string().email().optional().or(z.literal("")),

  ADMIN_PASSWORD: z.string().optional().or(z.literal("")),
})

const result = schema.safeParse(process.env)

if (!result.success) {
  console.error("Environment configuration error:")

  for (const issue of result.error.issues) {
    console.error(`${issue.path.join(".")}: ${issue.message}`)
  }

  process.exit(1)
}

const config = result.data

export const env = Object.freeze({
  ...config,

  CLIENT_URL: config.CLIENT_URL.split(",")
    .map((url) => url.trim())
    .filter(Boolean),

  TRUST_PROXY: config.TRUST_PROXY === "true",

  IS_PRODUCTION: config.NODE_ENV === "production",
})
