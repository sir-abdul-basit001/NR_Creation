import { useEffect, useState } from "react"

export default function ImageUploader({
  onFilesChange,
  multiple = true,
  maxFiles = 10,
}) {
  const [files, setFiles] = useState([])
  const [previews, setPreviews] = useState([])

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file))
    setPreviews(urls)

    return () => urls.forEach(URL.revokeObjectURL)
  }, [files])

  function handleChange(event) {
    const selected = Array.from(event.target.files || [])
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, multiple ? maxFiles : 1)

    setFiles(selected)
    onFilesChange?.(selected)
    event.target.value = ""
  }

  function removeFile(index) {
    const updated = files.filter((_, i) => i !== index)
    setFiles(updated)
    onFilesChange?.(updated)
  }

  return (
    <div className="admin-upload">
      <label className="admin-upload-drop">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          onChange={handleChange}
          hidden
        />

        <span className="admin-upload-icon">＋</span>
        <strong>Choose images</strong>
        <span>JPG, PNG, WEBP or AVIF</span>
      </label>

      {previews.length > 0 && (
        <div className="admin-image-preview-grid">
          {previews.map((src, index) => (
            <div className="admin-image-preview" key={src}>
              <img src={src} alt={files[index].name} />
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label="Remove image"
              >
                ×
              </button>
              <small>{files[index].name}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
