import mongoose from "mongoose"

const inquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 25,
      default: "",
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["new", "contacted", "done"],
      default: "new",
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

inquirySchema.index({ createdAt: -1 })

export default mongoose.model("Inquiry", inquirySchema)
