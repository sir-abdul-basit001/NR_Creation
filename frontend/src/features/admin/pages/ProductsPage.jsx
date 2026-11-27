import { useCallback, useEffect, useState } from "react"

import { adminApi } from "../../../services/adminApi.js"
import ImageUploader from "../components/ImageUploader.jsx"
import ImagePicker from "../components/ImagePicker.jsx"

const emptyProduct = {
  name: "",
  tagline: "",
  description: "",
  category: "",
  price: "",
  compareAtPrice: "",
  featured: false,
  status: "draft",
  order: 0,
  active: true,
}

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyProduct)
  const [editing, setEditing] = useState(null)
  const [files, setFiles] = useState([])
  const [selectedImage, setSelectedImage] = useState(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const loadProducts = useCallback(async () => {
    setLoading(true)

    try {
      const data = await adminApi("/admin/products")
      setProducts(Array.isArray(data) ? data : data.products || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function startEdit(product) {
    setEditing(product)
    setForm({
      ...emptyProduct,
      ...product,
      price: product.price ?? "",
      compareAtPrice: product.compareAtPrice ?? "",
    })
    setSelectedImage(product.images?.[0] || null)
    setFiles([])
  }

  function resetForm() {
    setEditing(null)
    setForm(emptyProduct)
    setFiles([])
    setSelectedImage(null)
  }

  async function saveProduct(event) {
    event.preventDefault()
    setSaving(true)
    setError("")

    try {
      const body = new FormData()

      Object.entries(form).forEach(([key, value]) => {
        body.append(key, String(value ?? ""))
      })

      if (files.length) {
        files.forEach((file) => body.append("images", file))
      } else if (selectedImage) {
        body.append("existingImages", JSON.stringify([selectedImage]))
      }

      await adminApi(
        editing ? `/admin/products/${editing._id}` : "/admin/products",
        {
          method: editing ? "PUT" : "POST",
          body,
        },
      )

      resetForm()
      await loadProducts()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeProduct(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return

    try {
      await adminApi(`/admin/products/${product._id}`, {
        method: "DELETE",
      })

      await loadProducts()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">SHOP MANAGEMENT</span>
          <h1>Products</h1>
          <p>Manage your shop products and their images.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <form className="admin-panel admin-product-form" onSubmit={saveProduct}>
        <h2>{editing ? "Edit product" : "Add new product"}</h2>

        <div className="admin-form-grid">
          <label>
            Product name
            <input
              className="admin-input"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </label>

          <label>
            Tagline
            <input
              className="admin-input"
              value={form.tagline}
              onChange={(e) => update("tagline", e.target.value)}
            />
          </label>

          <label>
            Category
            <input
              className="admin-input"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
            />
          </label>

          <label>
            Price
            <input
              className="admin-input"
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
            />
          </label>

          <label>
            Compare at price
            <input
              className="admin-input"
              type="number"
              min="0"
              value={form.compareAtPrice}
              onChange={(e) => update("compareAtPrice", e.target.value)}
            />
          </label>

          <label>
            Display order
            <input
              className="admin-input"
              type="number"
              min="0"
              value={form.order}
              onChange={(e) => update("order", e.target.value)}
            />
          </label>
        </div>

        <label>
          Description
          <textarea
            className="admin-input"
            rows={4}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </label>

        <div className="admin-form-grid">
          <label>
            Status
            <select
              className="admin-input"
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>

          <label>
            Active
            <select
              className="admin-input"
              value={String(form.active)}
              onChange={(e) => update("active", e.target.value === "true")}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </label>
        </div>

        <label className="admin-checkbox">
          <input
            type="checkbox"
            checked={Boolean(form.featured)}
            onChange={(e) => update("featured", e.target.checked)}
          />
          Featured product
        </label>

        <div className="admin-cover-section">
          <h3>Product images</h3>

          {selectedImage?.url && (
            <img
              className="admin-cover-preview"
              src={selectedImage.url}
              alt={selectedImage.alt || form.name}
            />
          )}

          <button type="button" onClick={() => setPickerOpen(true)}>
            Choose existing image
          </button>

          <ImageUploader
            onFilesChange={(selected) => {
              setFiles(selected)
              if (selected.length) setSelectedImage(null)
            }}
          />
        </div>

        <div className="admin-form-actions">
          <button type="button" onClick={resetForm}>
            Clear
          </button>
          <button className="admin-primary-button" disabled={saving}>
            {saving
              ? "Saving..."
              : editing
                ? "Update product"
                : "Create product"}
          </button>
        </div>
      </form>

      <div className="admin-panel">
        <h2>All products</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="admin-table-product">
                        {(product.images?.[0]?.url || product.image) && (
                          <img
                            src={product.images?.[0]?.url || product.image}
                            alt=""
                          />
                        )}
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.price ?? 0}</td>
                    <td>
                      {product.status ||
                        (product.active ? "Active" : "Inactive")}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => startEdit(product)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-danger-button"
                          onClick={() => removeProduct(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ImagePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          setSelectedImage(item)
          setFiles([])
        }}
      />
    </section>
  )
}
