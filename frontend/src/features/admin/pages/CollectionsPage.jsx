import { useCallback, useEffect, useState } from "react"

import { adminApi } from "../../../services/adminApi.js"
import ImagePicker from "../components/ImagePicker.jsx"
import ImageUploader from "../components/ImageUploader.jsx"

const emptyCollection = {
  name: "",
  description: "",
  status: "draft",
  order: 0,
  coverImage: null,
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState([])
  const [form, setForm] = useState(emptyCollection)
  const [editing, setEditing] = useState(null)
  const [files, setFiles] = useState([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const loadCollections = useCallback(async () => {
    setLoading(true)

    try {
      const data = await adminApi("/collections/admin")
      setCollections(Array.isArray(data) ? data : data.collections || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCollections()
  }, [loadCollections])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function editCollection(collection) {
    setEditing(collection)
    setForm({
      ...emptyCollection,
      ...collection,
      coverImage: collection.coverImage || null,
    })
    setFiles([])
  }

  function reset() {
    setEditing(null)
    setForm(emptyCollection)
    setFiles([])
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError("")

    try {
      const body = new FormData()

      Object.entries(form).forEach(([key, value]) => {
        if (key === "coverImage") return
        body.append(key, value ?? "")
      })

      if (files[0]) {
        body.append("image", files[0])
      } else if (form.coverImage) {
        body.append("coverImage", JSON.stringify(form.coverImage))
      }

      await adminApi(
        editing ? `/collections/admin/${editing._id}` : "/collections/admin",
        {
          method: editing ? "PATCH" : "POST",
          body,
        },
      )

      reset()
      await loadCollections()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeCollection(collection) {
    if (!window.confirm(`Delete "${collection.name}"?`)) return

    try {
      await adminApi(`/collections/admin/${collection._id}`, {
        method: "DELETE",
      })

      await loadCollections()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">SHOP MANAGEMENT</span>
          <h1>Collections</h1>
          <p>Organize products into shop collections.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <form className="admin-panel" onSubmit={save}>
        <h2>{editing ? "Edit collection" : "Create collection"}</h2>

        <label>
          Collection name
          <input
            className="admin-input"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
        </label>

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

        <div className="admin-cover-section">
          <h3>Collection cover</h3>

          {form.coverImage?.url && (
            <img
              className="admin-cover-preview"
              src={form.coverImage.url}
              alt={form.coverImage.alt || form.name}
            />
          )}

          <button type="button" onClick={() => setPickerOpen(true)}>
            Choose existing image
          </button>

          <ImageUploader multiple={false} onFilesChange={setFiles} />
        </div>

        <div className="admin-form-actions">
          <button type="button" onClick={reset}>
            Clear
          </button>
          <button className="admin-primary-button" disabled={saving}>
            {saving
              ? "Saving..."
              : editing
                ? "Update collection"
                : "Create collection"}
          </button>
        </div>
      </form>

      <div className="admin-panel">
        <h2>All collections</h2>

        {loading ? (
          <p>Loading collections...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Collection</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {collections.map((collection) => (
                  <tr key={collection._id}>
                    <td>
                      <div className="admin-table-product">
                        {collection.coverImage?.url && (
                          <img src={collection.coverImage.url} alt="" />
                        )}
                        <strong>{collection.name}</strong>
                      </div>
                    </td>
                    <td>{collection.status}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => editCollection(collection)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-danger-button"
                          onClick={() => removeCollection(collection)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!collections.length && (
              <p className="admin-empty">No collections created yet.</p>
            )}
          </div>
        )}
      </div>

      <ImagePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          update("coverImage", {
            url: item.url,
            publicId: item.publicId,
            alt: item.alt || item.filename,
          })
          setFiles([])
        }}
      />
    </section>
  )
}
