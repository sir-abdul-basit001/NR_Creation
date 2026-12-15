import mongoose from "mongoose"
import { env } from "./env.js"

let connectionPromise = null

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

  mongoose.set("strictQuery", true)

  connectionPromise = mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 0,
  })

  try {
    await connectionPromise

    console.log("MongoDB connected:", mongoose.connection.name)

    mongoose.connection.on("error", (error) => {
      console.error("MongoDB connection error:", error.message)
    })

    mongoose.connection.on("disconnected", () => {
      console.error("MongoDB disconnected")
    })

    return mongoose.connection
  } catch (error) {
    connectionPromise = null
    throw error
  }
}

export async function disconnectDatabase() {
  connectionPromise = null

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.log("MongoDB disconnected gracefully")
  }
}
