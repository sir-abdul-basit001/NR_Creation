import http from "node:http"

import app from "./app.js"
import { env } from "./config/env.js"
import { connectDatabase, disconnectDatabase } from "./config/database.js"

let server
let shuttingDown = false

async function startServer() {
  try {
    await connectDatabase()

    server = http.createServer(app)

    server.listen(env.PORT, () => {
      console.log(`
====================================
       NR CREATION BACKEND
====================================
Environment: ${env.NODE_ENV}
Port:        ${env.PORT}
API:         http://localhost:${env.PORT}/api
Health:      http://localhost:${env.PORT}/api/health
====================================
      `)
    })

    server.on("error", (error) => {
      console.error("HTTP server error:", error)
      process.exitCode = 1
    })
  } catch (error) {
    console.error("Server startup failed:", error.message)
    process.exitCode = 1
    await disconnectDatabase().catch(() => {})
  }
}

async function shutdown(signal) {
  if (shuttingDown) return

  shuttingDown = true
  console.log(`${signal} received. Shutting down...`)

  const forceExit = setTimeout(() => {
    console.error("Forced shutdown after timeout")
    process.exit(1)
  }, 10000)

  forceExit.unref()

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error)
          else resolve()
        })
      })
    }

    await disconnectDatabase()
    clearTimeout(forceExit)
    process.exit(0)
  } catch (error) {
    console.error("Shutdown error:", error)
    process.exit(1)
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"))
process.on("SIGINT", () => shutdown("SIGINT"))

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error)
  shutdown("UNHANDLED_REJECTION")
})

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error)
  process.exit(1)
})

startServer()
