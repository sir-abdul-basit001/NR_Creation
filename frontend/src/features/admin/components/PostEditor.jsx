import { useEffect, useState } from "react"
import ImagePicker from "./ImagePicker.jsx"
import ImageUploader from "./ImageUploader.jsx"
import { adminApi } from "../../../services/adminApi.js"

const initialForm = {
  title: "",
  excerpt: "",
  content: "",
  type: "blog",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
  coverImage: null,
}

export default function PostEditor({ post, onSaved, onCancel }) {
  const [form, setForm] = useState(initialForm)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [files, setFiles] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!post) {
      setForm(initialForm)
      setFiles([])
      return
    }

    setForm({
      ...initialForm,
      ...post,
      coverImage: post.coverImage || null,
    })
    setFiles([])
  }, [post])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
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

      const path = post ? `/posts/admin/${post._id}` : "/posts/admin"

      const data = await adminApi(path, {
        method: post ? "PATCH" : "POST",
        body,
      })

      onSaved?.(data.post)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="admin-editor" onSubmit={save}>
      <div className="admin-editor-heading">
        <div>
          <h2>{post ? "Edit post" : "Create post"}</h2>
          <p>Manage your website content.</p>
        </div>

        <button type="button" onClick={onCancel}>
          Close
        </button>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <label>
        Post title
        <input
          className="admin-input"
          required
          maxLength={120}
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
        />
      </label>

      <label>
        Excerpt
        <textarea
          className="admin-input"
          rows={3}
          value={form.excerpt}
          onChange={(e) => update("excerpt", e.target.value)}
        />
      </label>

      <label>
        Content
        <textarea
          className="admin-input"
          rows={10}
          value={form.content}
          onChange={(e) => update("content", e.target.value)}
        />
      </label>

      <div className="admin-form-grid">
        <label>
          Content type
          <select
            className="admin-input"
            value={form.type}
            onChange={(e) => update("type", e.target.value)}
          >
            <option value="blog">Blog</option>
            <option value="promotion">Promotion</option>
          </select>
        </label>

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
      </div>

      <div className="admin-cover-section">
        <h3>Cover image</h3>

        {form.coverImage?.url && (
          <img
            className="admin-cover-preview"
            src={form.coverImage.url}
            alt={form.coverImage.alt || "Post cover"}
          />
        )}

        <button type="button" onClick={() => setPickerOpen(true)}>
          Choose from Media Library
        </button>

        <ImageUploader multiple={false} onFilesChange={setFiles} />

        {form.coverImage && (
          <button type="button" onClick={() => update("coverImage", null)}>
            Clear selected image
          </button>
        )}
      </div>

      <label>
        SEO title
        <input
          className="admin-input"
          value={form.seoTitle}
          onChange={(e) => update("seoTitle", e.target.value)}
        />
      </label>

      <label>
        SEO description
        <textarea
          className="admin-input"
          value={form.seoDescription}
          onChange={(e) => update("seoDescription", e.target.value)}
        />
      </label>

      <div className="admin-form-actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save post"}
        </button>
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
    </form>
  )
}
