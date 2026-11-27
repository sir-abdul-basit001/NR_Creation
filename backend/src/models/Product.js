import mongoose from "mongoose"

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },

    tagline: {
      type: String,
      trim: true,
      maxlength: 160,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "Other",
      index: true,
    },

    price: {
      type: Number,
      min: 0,
      default: 0,
    },

    compareAtPrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    images: [
      {
        url: {
          type: String,
          trim: true,
        },
        publicId: {
          type: String,
          trim: true,
        },
        alt: {
          type: String,
          trim: true,
          maxlength: 160,
          default: "",
        },
      },
    ],

    image: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    featured: {
      type: Boolean,
      default: false,
      index: true,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },

    order: {
      type: Number,
      default: 0,
      min: 0,
    },

    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

productSchema.index({ status: 1, active: 1, order: 1 })
productSchema.index({ name: "text", description: "text", tagline: "text" })

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema)
