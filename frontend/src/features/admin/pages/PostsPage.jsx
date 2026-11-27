import { useCallback, useEffect, useState } from "react"

import { adminApi } from "../../../services/adminApi.js"
import PostEditor from "../components/PostEditor.jsx"

export default function PostsPage() {
  const [posts, setPosts] = useState([])
  const [editingPost, setEditingPost] = useState(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadPosts = useCallback(async () => {
    setLoading(true)
    setError("")

    try {
      const data = await adminApi("/posts/admin")
      setPosts(Array.isArray(data) ? data : data.posts || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPosts()
  }, [loadPosts])

  async function deletePost(post) {
    if (!window.confirm(`Delete "${post.title}"?`)) return

    try {
      await adminApi(`/posts/admin/${post._id}`, {
        method: "DELETE",
      })

      await loadPosts()
    } catch (err) {
      setError(err.message)
    }
  }

  function createPost() {
    setEditingPost(null)
    setEditorOpen(true)
  }

  function editPost(post) {
    setEditingPost(post)
    setEditorOpen(true)
  }

  async function handleSaved() {
    setEditorOpen(false)
    setEditingPost(null)
    await loadPosts()
  }

  if (editorOpen) {
    return (
      <section className="admin-page">
        <PostEditor
          post={editingPost}
          onSaved={handleSaved}
          onCancel={() => setEditorOpen(false)}
        />
      </section>
    )
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Posts</h1>
          <p>Create and manage blogs and promotions.</p>
        </div>

        <button
          className="admin-primary-button"
          type="button"
          onClick={createPost}
        >
          + Create post
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      {loading ? (
        <p>Loading posts...</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Post</th>
                <th>Type</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {posts.map((post) => (
                <tr key={post._id}>
                  <td>
                    <div className="admin-table-product">
                      {post.coverImage?.url && (
                        <img src={post.coverImage.url} alt="" />
                      )}
                      <strong>{post.title}</strong>
                    </div>
                  </td>

                  <td>{post.type}</td>

                  <td>
                    <span className={`admin-status ${post.status}`}>
                      {post.status}
                    </span>
                  </td>

                  <td>
                    {post.updatedAt
                      ? new Date(post.updatedAt).toLocaleDateString()
                      : "N/A"}
                  </td>

                  <td>
                    <div className="admin-row-actions">
                      <button type="button" onClick={() => editPost(post)}>
                        Edit
                      </button>
                      <button
                        className="admin-danger-button"
                        type="button"
                        onClick={() => deletePost(post)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!posts.length && (
            <p className="admin-empty">No posts created yet.</p>
          )}
        </div>
      )}
    </section>
  )
}
