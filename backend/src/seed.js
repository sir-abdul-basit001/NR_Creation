import bcrypt from "bcryptjs"

import { env } from "./config/env.js"
import { connectDatabase, disconnectDatabase } from "./config/database.js"

import Admin from "./models/Admin.js"
import Product from "./models/Product.js"

async function seed() {
  try {
    await connectDatabase()

    const defaults = [
      {
        name: "Custom Neon Signs",
        tagline: "Your name or phrase, lit.",
        order: 0,
      },
      {
        name: "Engraved Wallets",
        tagline: "Initials that last.",
        order: 1,
      },
      {
        name: "Name Jewellery",
        tagline: "Worn close, spelled your way.",
        order: 2,
      },
      {
        name: "Gift Hampers",
        tagline: "Curated and wrapped.",
        order: 3,
      },
    ]

    for (const product of defaults) {
      await Product.updateOne(
        { name: product.name },
        { $setOnInsert: product },
        { upsert: true },
      )
    }

    console.log("Default collections checked.")

    if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
      if (env.ADMIN_PASSWORD.length < 12) {
        throw new Error("Admin password must contain at least 12 characters.")
      }

      const existingAdmin = await Admin.findOne({
        email: env.ADMIN_EMAIL.toLowerCase(),
      })

      if (!existingAdmin) {
        const hash = await bcrypt.hash(env.ADMIN_PASSWORD, 12)

        await Admin.create({
          email: env.ADMIN_EMAIL,
          hash,
        })

        console.log("Initial admin account created.")
      } else {
        console.log("Admin account already exists. Password unchanged.")
      }
    } else {
      console.log("Admin credentials not configured. Skipping admin creation.")
    }
  } catch (error) {
    console.error("Seeding failed:", error)
    process.exitCode = 1
  } finally {
    await disconnectDatabase()
  }
}

await seed()
