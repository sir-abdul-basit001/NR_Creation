import mongoose from "mongoose"

const mediaSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
      unique: true,
    },
    filename: {
      type: String,
      default: "",
    },
    alt: {
      type: String,
      default: "",
      maxlength: 200,
    },
    format: String,
    width: Number,
    height: Number,
    bytes: Number,
    folder: {
      type: String,
      default: "nr-creation",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

export default mongoose.model("Media", mediaSchema)
