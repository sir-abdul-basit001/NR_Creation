import mongoose from "mongoose"

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },

    excerpt: {
      type: String,
      trim: true,
      maxlength: 400,
      default: "",
    },

    content: {
      type: String,
      trim: true,
      maxlength: 30000,
      default: "",
    },

    type: {
      type: String,
      enum: ["blog", "promotion"],
      default: "blog",
      index: true,
    },

    coverImage: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
      alt: {
        type: String,
        default: "",
      },
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    seoTitle: {
      type: String,
      trim: true,
      maxlength: 180,
      default: "",
    },

    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

postSchema.index({ status: 1, publishedAt: -1 })

export default mongoose.models.Post || mongoose.model("Post", postSchema)
