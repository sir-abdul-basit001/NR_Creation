import express from "express"
import cors from "cors"
import helmet from "helmet"
import compression from "compression"
import cookieParser from "cookie-parser"
import rateLimit from "express-rate-limit"

import { env } from "./config/env.js"
import { connectDatabase } from "./config/database.js"
import apiRoutes from "./routes/index.js"
import { notFound } from "./middleware/notFound.js"
import { errorHandler } from "./middleware/errorHandler.js"

const app = express()

if (env.TRUST_PROXY) {
  app.set("trust proxy", 1)
}

app.disable("x-powered-by")

app.use(helmet())

const allowedOrigins = new Set(env.CLIENT_URL.map((url) => new URL(url).origin))

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true)
      }

      console.error("Blocked CORS origin:", origin)
      return callback(new Error(`Origin not allowed by CORS: ${origin}`))
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
)

app.use(compression())

app.use(
  express.json({
    limit: "20kb",
    strict: true,
  }),
)

app.use(
  express.urlencoded({
    extended: false,
    limit: "20kb",
  }),
)

app.use(cookieParser())

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
)

app.use("/api", async (req, res, next) => {
  try {
    await connectDatabase()
    next()
  } catch (error) {
    next(error)
  }
})

app.use("/api", apiRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
