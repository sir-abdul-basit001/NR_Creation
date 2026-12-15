import { useCallback, useEffect, useState } from "react"

import { adminApi } from "../../../services/adminApi.js"
import ImageUploader from "../components/ImageUploader.jsx"
import MediaCard from "../components/MediaCard.jsx"

export default function MediaLibraryPage() {
  const [items, setItems] = useState([])
  const [files, setFiles] = useState([])
  const [search, setSearch] = useState("")
  const [folder, setFolder] = useState("")
  const [folders, setFolders] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const loadMedia = useCallback(async () => {
    setLoading(true)
    setError("")

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        search: search.trim(),
        folder,
      })

      const data = await adminApi(`/media?${params.toString()}`)

      console.log("MEDIA API RESPONSE:", data)

      const mediaItems = Array.isArray(data.items) ? data.items : []

      setItems(mediaItems)
      setFolders(Array.isArray(data.folders) ? data.folders : [])
      setPages(Math.max(1, data.pagination?.pages || 1))
      setTotal(data.pagination?.total || mediaItems.length)
    } catch (err) {
      console.error("MEDIA LOAD ERROR:", err)
      setItems([])
      setError(err.message || "Unable to load media.")
    } finally {
      setLoading(false)
    }
  }, [page, search, folder])

  useEffect(() => {
    loadMedia()
  }, [loadMedia])

  async function upload() {
    if (!files.length) {
      setError("Choose at least one image.")
      return
    }

    setUploading(true)
    setError("")
    setMessage("")

    try {
      const body = new FormData()

      body.append("folder", folder || "nr-creation")

      files.forEach((file) => {
        body.append("images", file)
      })

      const result = await adminApi("/media", {
        method: "POST",
        body,
      })

      console.log("MEDIA UPLOAD RESPONSE:", result)

      setFiles([])
      setMessage(result.message || "Images uploaded successfully.")

      if (page !== 1) {
        setPage(1)
      } else {
        await loadMedia()
      }
    } catch (err) {
      console.error("MEDIA UPLOAD ERROR:", err)
      setError(err.message || "Image upload failed.")
    } finally {
      setUploading(false)
    }
  }

  async function editMedia(item) {
    const filename = window.prompt("Image name:", item.filename)
    if (filename === null) return

    const alt = window.prompt("Image alt text:", item.alt || "")
    if (alt === null) return

    const nextFolder = window.prompt("Folder:", item.folder || "nr-creation")

    if (nextFolder === null) return

    try {
      await adminApi(`/media/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          filename,
          alt,
          folder: nextFolder,
        }),
      })

      setMessage("Image details updated.")
      await loadMedia()
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteMedia(item) {
    if (!window.confirm(`Delete "${item.filename}" permanently?`)) {
      return
    }

    try {
      await adminApi(`/media/${item._id}`, {
        method: "DELETE",
      })

      setMessage("Image deleted successfully.")
      await loadMedia()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Media Library</h1>
          <p>Manage images stored in your Cloudinary account.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      {message && <div className="admin-alert">{message}</div>}

      <div className="admin-panel">
        <h2>Upload images</h2>

        <ImageUploader onFilesChange={setFiles} />

        <button
          className="admin-primary-button"
          type="button"
          onClick={upload}
          disabled={uploading || !files.length}
        >
          {uploading ? "Uploading..." : `Upload ${files.length} images`}
        </button>
      </div>

      <div className="admin-toolbar">
        <input
          className="admin-input"
          placeholder="Search images..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
        />

        <select
          className="admin-input"
          value={folder}
          onChange={(event) => {
            setFolder(event.target.value)
            setPage(1)
          }}
        >
          <option value="">All folders</option>

          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-media-summary">
        {total} images in your media library
      </div>

      {loading ? (
        <p>Loading media...</p>
      ) : (
        <>
          {items.length > 0 && (
            <div className="admin-media-grid">
              {items.map((item) => (
                <MediaCard
                  key={item._id}
                  item={item}
                  onEdit={editMedia}
                  onDelete={deleteMedia}
                />
              ))}
            </div>
          )}

          {!items.length && (
            <div className="admin-empty">
              {search || folder
                ? "No images match your search."
                : "Your media library is empty. Upload your first image."}
            </div>
          )}

          <div className="admin-pagination">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {pages}
            </span>

            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  )
}
