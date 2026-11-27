import cloudinary from "../config/cloudinary.js"

export function uploadImage(buffer, folder = "nr-creation") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      },
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      },
    )

    stream.end(buffer)
  })
}

export async function deleteCloudinaryImage(publicId) {
  if (!publicId) return null

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  })
}
