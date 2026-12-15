import app from "../src/app.js"
import { connectDatabase } from "../src/config/database.js"

let databaseConnection

export default async function handler(req, res) {
  try {
    if (!databaseConnection) {
      databaseConnection = connectDatabase().catch((error) => {
        databaseConnection = null
        throw error
      })
    }

    await databaseConnection

    return app(req, res)
  } catch (error) {
    console.error("Vercel API error:", error)

    return res.status(500).json({
      success: false,
      message: "Server connection failed",
    })
  }
}
