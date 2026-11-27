import { useEffect, useState } from "react"
import { adminApi } from "../../../services/adminApi.js"

export default function ImagePicker({ open, onClose, onSelect }) {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!open) return

    let cancelled = false

    async function loadMedia() {
      setLoading(true)
      setError("")

      try {
        const data = await adminApi(
          `/media?search=${encodeURIComponent(search)}&limit=50`,
        )

        if (!cancelled) setItems(data.items || [])
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadMedia()

    return () => {
      cancelled = true
    }
  }, [open, search])

  if (!open) return null

  return (
    <div className="admin-modal-backdrop" onMouseDown={onClose}>
      <div
        className="admin-modal admin-image-picker"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <h2>Select an image</h2>
            <p>Choose an image from your media library.</p>
          </div>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <input
          className="admin-input"
          placeholder="Search images..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {loading && <p>Loading images...</p>}
        {error && <p className="admin-error">{error}</p>}

        {!loading && !error && (
          <div className="admin-media-grid">
            {items.map((item) => (
              <button
                className="admin-picker-item"
                key={item._id}
                type="button"
                onClick={() => {
                  onSelect(item)
                  onClose()
                }}
              >
                <img src={item.url} alt={item.alt || item.filename} />
                <span>{item.filename}</span>
              </button>
            ))}

            {!items.length && <p>No images found.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
