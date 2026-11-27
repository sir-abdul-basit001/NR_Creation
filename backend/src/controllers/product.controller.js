import Product from "../models/Product.js"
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

async function createUniqueSlug(name, excludeId = null) {
  const base = slugify(name) || "product"
  let slug = base
  let count = 1

  while (
    await Product.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${base}-${count++}`
  }

  return slug
}

export async function getPublicProducts(req, res) {
  const products = await Product.find({
    active: true,
    status: "published",
  }).sort({ order: 1, createdAt: -1 })

  res.json(products)
}

export async function getAdminProducts(req, res) {
  const products = await Product.find().sort({
    order: 1,
    createdAt: -1,
  })

  res.json(products)
}

export async function createProduct(req, res) {
  const {
    name,
    tagline,
    description,
    category,
    price,
    compareAtPrice,
    featured,
    status,
    order,
    active,
  } = req.body

  if (!name?.trim()) {
    return res.status(400).json({
      message: "Product name is required.",
    })
  }

  const images = []

  for (const file of req.files || []) {
    const uploaded = await uploadImage(file.buffer, "nr-creation/products")

    images.push({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: name.trim(),
    })

    await Media.create({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      filename: file.originalname,
      alt: name.trim(),
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      folder: "nr-creation/products",
    })
  }

  const product = await Product.create({
    name: name.trim(),
    slug: await createUniqueSlug(name),
    tagline,
    description,
    category,
    price: Number(price) || 0,
    compareAtPrice: Number(compareAtPrice) || 0,
    featured: featured === "true" || featured === true,
    status: status || "published",
    order: Number(order) || 0,
    active:
      active === undefined
        ? true
        : active === "false"
          ? false
          : active !== false,
    images,
    image: images[0]?.url || "",
  })

  res.status(201).json({
    message: "Product created successfully.",
    product,
  })
}

export async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id)

  if (!product) {
    return res.status(404).json({
      message: "Product not found.",
    })
  }

  const fields = ["name", "tagline", "description", "category", "status"]

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field]
    }
  }

  if (req.body.price !== undefined) {
    product.price = Number(req.body.price) || 0
  }

  if (req.body.compareAtPrice !== undefined) {
    product.compareAtPrice = Number(req.body.compareAtPrice) || 0
  }

  if (req.body.order !== undefined) {
    product.order = Number(req.body.order) || 0
  }

  if (req.body.featured !== undefined) {
    product.featured =
      req.body.featured === "true" || req.body.featured === true
  }

  if (req.body.active !== undefined) {
    product.active = req.body.active === "true" || req.body.active === true
  }

  if (req.body.name) {
    product.slug = await createUniqueSlug(req.body.name, product._id)
  }

  for (const file of req.files || []) {
    const uploaded = await uploadImage(file.buffer, "nr-creation/products")

    const image = {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: product.name,
    }

    product.images.push(image)

    await Media.create({
      ...image,
      filename: file.originalname,
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      folder: "nr-creation/products",
    })
  }

  product.image = product.images[0]?.url || product.image

  await product.save()

  res.json({
    message: "Product updated successfully.",
    product,
  })
}

export async function deleteProduct(req, res) {
  const product = await Product.findById(req.params.id)

  if (!product) {
    return res.status(404).json({
      message: "Product not found.",
    })
  }

  await product.deleteOne()

  res.json({
    message: "Product deleted successfully.",
  })
}

export async function deleteProductImage(req, res) {
  const product = await Product.findById(req.params.id)

  if (!product) {
    return res.status(404).json({
      message: "Product not found.",
    })
  }

  const image = product.images.id(req.params.imageId)

  if (!image) {
    return res.status(404).json({
      message: "Product image not found.",
    })
  }

  const publicId = image.publicId

  product.images.pull({ _id: req.params.imageId })
  product.image = product.images[0]?.url || ""

  await product.save()

  if (publicId) {
    const usedElsewhere = await Product.exists({
      _id: { $ne: product._id },
      "images.publicId": publicId,
    })

    if (!usedElsewhere) {
      await deleteCloudinaryImage(publicId)
      await Media.deleteOne({ publicId })
    }
  }

  res.json({
    message: "Product image deleted successfully.",
    product,
  })
}
