import mongoose from "mongoose"
import { env } from "./env.js"

export async function connectDatabase() {
  const uri = env.MONGO_URI.trim()

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error("Invalid MONGO_URI. Check your backend .env file.")
  }

  mongoose.set("strictQuery", true)

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 2,
  })

  console.log("MongoDB connected:", mongoose.connection.name)

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message)
  })

  mongoose.connection.on("disconnected", () => {
    console.error("MongoDB disconnected")
  })
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.log("MongoDB disconnected gracefully")
  }
}
