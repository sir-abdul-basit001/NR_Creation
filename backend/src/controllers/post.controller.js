import Post from "../models/Post.js"
import Media from "../models/Media.js"
import {
  uploadImage,
  deleteCloudinaryImage,
} from "../services/cloudinary.service.js"

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

async function createUniqueSlug(title, excludeId = null) {
  const base = slugify(title) || "post"
  let slug = base
  let count = 1

  while (
    await Post.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${base}-${count++}`
  }

  return slug
}

export async function getPublicPosts(req, res) {
  const posts = await Post.find({
    status: "published",
  }).sort({ publishedAt: -1, createdAt: -1 })

  res.json(posts)
}

export async function getAdminPosts(req, res) {
  const posts = await Post.find().sort({
    createdAt: -1,
  })

  res.json(posts)
}

export async function createPost(req, res) {
  const { title, excerpt, content, type, status, seoTitle, seoDescription } =
    req.body

  if (!title?.trim()) {
    return res.status(400).json({
      message: "Post title is required.",
    })
  }

  let coverImage = {
    url: "",
    publicId: "",
    alt: "",
  }

  if (req.file) {
    const uploaded = await uploadImage(req.file.buffer, "nr-creation/posts")

    coverImage = {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: title.trim(),
    }

    await Media.create({
      ...coverImage,
      filename: req.file.originalname,
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      folder: "nr-creation/posts",
    })
  }

  const postStatus = status === "published" ? "published" : "draft"

  const post = await Post.create({
    title: title.trim(),
    slug: await createUniqueSlug(title),
    excerpt,
    content,
    type: type === "promotion" ? "promotion" : "blog",
    status: postStatus,
    coverImage,
    seoTitle,
    seoDescription,
    publishedAt: postStatus === "published" ? new Date() : null,
  })

  res.status(201).json({
    message: "Post created successfully.",
    post,
  })
}

export async function updatePost(req, res) {
  const post = await Post.findById(req.params.id)

  if (!post) {
    return res.status(404).json({
      message: "Post not found.",
    })
  }

  const fields = ["title", "excerpt", "content", "seoTitle", "seoDescription"]

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      post[field] = req.body[field]
    }
  }

  if (req.body.type !== undefined) {
    post.type = req.body.type === "promotion" ? "promotion" : "blog"
  }

  if (req.body.status !== undefined) {
    post.status = req.body.status === "published" ? "published" : "draft"

    post.publishedAt =
      post.status === "published" ? post.publishedAt || new Date() : null
  }

  if (req.body.title) {
    post.slug = await createUniqueSlug(req.body.title, post._id)
  }

  if (req.file) {
    const uploaded = await uploadImage(req.file.buffer, "nr-creation/posts")

    const oldPublicId = post.coverImage?.publicId

    post.coverImage = {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: post.title,
    }

    await Media.create({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      filename: req.file.originalname,
      alt: post.title,
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      folder: "nr-creation/posts",
    })

    if (oldPublicId) {
      const usedByProduct = await ProductImageInUse(oldPublicId)
      const usedByPost = await Post.exists({
        _id: { $ne: post._id },
        "coverImage.publicId": oldPublicId,
      })

      if (!usedByProduct && !usedByPost) {
        await deleteCloudinaryImage(oldPublicId)
        await Media.deleteOne({ publicId: oldPublicId })
      }
    }
  }

  await post.save()

  res.json({
    message: "Post updated successfully.",
    post,
  })
}

async function ProductImageInUse(publicId) {
  const Product = (await import("../models/Product.js")).default

  return Product.exists({
    $or: [{ "images.publicId": publicId }],
  })
}

export async function deletePost(req, res) {
  const post = await Post.findById(req.params.id)

  if (!post) {
    return res.status(404).json({
      message: "Post not found.",
    })
  }

  const publicId = post.coverImage?.publicId

  await post.deleteOne()

  if (publicId) {
    const Product = (await import("../models/Product.js")).default

    const usedByProduct = await Product.exists({
      "images.publicId": publicId,
    })

    const usedByPost = await Post.exists({
      "coverImage.publicId": publicId,
    })

    if (!usedByProduct && !usedByPost) {
      await deleteCloudinaryImage(publicId)
      await Media.deleteOne({ publicId })
    }
  }

  res.json({
    message: "Post deleted successfully.",
  })
}
