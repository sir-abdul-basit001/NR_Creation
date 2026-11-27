export default function MediaCard({
  item,
  onEdit,
  onDelete,
  onSelect,
  selectionMode = false,
}) {
  return (
    <article className="admin-media-card">
      <img
        className="admin-media-image"
        src={item.url}
        alt={item.alt || item.filename}
        loading="lazy"
      />

      <div className="admin-media-info">
        <strong title={item.filename}>{item.filename}</strong>
        <small>{item.folder || "nr-creation"}</small>
        <small>
          {item.width || "?"} × {item.height || "?"}
        </small>

        <div className="admin-media-actions">
          {selectionMode ? (
            <button type="button" onClick={() => onSelect(item)}>
              Select
            </button>
          ) : (
            <>
              <button type="button" onClick={() => onEdit(item)}>
                Edit
              </button>

              <button
                className="admin-danger-button"
                type="button"
                onClick={() => onDelete(item)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
