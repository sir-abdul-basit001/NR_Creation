import multer from "multer"

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"]

const storage = multer.memoryStorage()

const upload = multer({
  storage,

  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 10,
  },

  fileFilter(req, file, callback) {
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error(
        "Only JPG, PNG, WEBP and AVIF images are allowed.",
      )

      error.statusCode = 400

      return callback(error)
    }

    callback(null, true)
  },
})

export const uploadImages = upload.array("images", 10)
export const uploadSingleImage = upload.single("image")
