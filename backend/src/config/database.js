import mongoose from "mongoose"
import { env } from "./env.js"

export async function connectDatabase() {
  mongoose.set("strictQuery", true)

  await mongoose.connect(env.MONGO_URI, {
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
