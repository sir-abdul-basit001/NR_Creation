import mongoose from "mongoose"
import { env } from "./env.js"

let connectionPromise = null

mongoose.set("strictQuery", true)

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message)
})

mongoose.connection.on("disconnected", () => {
  console.error("MongoDB disconnected")
})

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (connectionPromise) {
    return connectionPromise
  }

  const uri = env.MONGO_URI.trim()

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error("Invalid MONGO_URI.")
  }

  const pendingConnection = mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 10000,
    waitQueueTimeoutMS: 10000,
  })

  connectionPromise = pendingConnection

  try {
    await pendingConnection

    console.log("MongoDB connected:", mongoose.connection.name)

    return mongoose.connection
  } catch (error) {
    console.error("MongoDB connection failed:", error.message)
    throw error
  } finally {
    if (connectionPromise === pendingConnection) {
      connectionPromise = null
    }
  }
}

export async function disconnectDatabase() {
  connectionPromise = null

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.log("MongoDB disconnected gracefully")
  }
}
