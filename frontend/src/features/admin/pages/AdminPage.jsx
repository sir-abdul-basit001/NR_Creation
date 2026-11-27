import { useCallback, useEffect, useMemo, useState } from "react"
import "./../styles/admin.css"

// Small fetch wrapper. Adds the auth token and handles JSON or FormData bodies.
const api = async (path, options = {}, token) => {
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  // FormData sets its own content type (with the boundary), so we skip it there
  if (!isFormData && options.body !== undefined) {
    headers["Content-Type"] = "application/json"
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? options.body
          : JSON.stringify(options.body),
  })

  // Some error responses have no JSON body, so don't let parsing crash us
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.error || data.message || "Request failed")

    error.status = response.status
    throw error
  }

  return data
}

// The backend wraps lists differently on different routes, so check the usual shapes
const getList = (response, key) => {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.[key])) return response[key]
  if (Array.isArray(response?.data)) return response.data
  if (Array.isArray(response?.data?.[key])) return response.data[key]
  if (Array.isArray(response?.results)) return response.results

  return []
}

const formatDate = (value) => {
  if (!value) return "Date unavailable"

  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

// "My First Post!" -> "my-first-post"
const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

// ---------- Login screen ----------

function Login({ onLogin }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: { email, password },
      })

      if (!data.token) {
        throw new Error("The login response did not contain a token.")
      }

      onLogin(data.token)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="adm login">
      <form onSubmit={submit}>
        <span className="admin-eyebrow">NR CREATION</span>

        <h1>
          Admin <em>Portal</em>
        </h1>

        <p>Sign in to manage your website.</p>

        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Password
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />

            {/* type="button" so it doesn't submit the form */}
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        {error && <p className="err">{error}</p>}

        <button className="b" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <a href="/">← Back to website</a>
      </form>
    </main>
  )
}

// ---------- Admin dashboard ----------

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem("nr_t") || "")

  const [tab, setTab] = useState("dashboard")

  const [products, setProducts] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [media, setMedia] = useState([])
  const [posts, setPosts] = useState([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  // null = editor closed, "new" = creating, otherwise the id being edited
  const [productEditor, setProductEditor] = useState(null)
  const [postEditor, setPostEditor] = useState(null)

  const [productForm, setProductForm] = useState({
    name: "",
    tagline: "",
    description: "",
    category: "",
    price: "",
    compareAtPrice: "",
    order: "0",
    active: true,
    featured: false,
    status: "draft",
  })

  const [productFiles, setProductFiles] = useState([])

  const [postForm, setPostForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    type: "blog",
    status: "draft",
    seoTitle: "",
    seoDescription: "",
  })

  const [postFile, setPostFile] = useState(null)

  // ---------- Auth ----------

  const logout = useCallback(() => {
    localStorage.removeItem("nr_t")

    setToken("")
    setProducts([])
    setInquiries([])
    setMedia([])
    setPosts([])
    setError("")
  }, [])

  // Every request goes through here so an expired token logs us out automatically
  const call = useCallback(
    async (path, options = {}) => {
      try {
        return await api(path, options, token)
      } catch (err) {
        if (err.status === 401) {
          logout()
        }

        throw err
      }
    },
    [token, logout],
  )

  const handleLogin = (value) => {
    localStorage.setItem("nr_t", value)
    setToken(value)
  }

  // ---------- Loading data ----------

  const load = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError("")

    // allSettled so one broken endpoint doesn't stop the rest from loading
    const results = await Promise.allSettled([
      call("/admin/products"),
      call("/admin/inquiries"),
      call("/media"),
      call("/posts/admin"),
    ])

    const messages = []

    if (results[0].status === "fulfilled") {
      setProducts(getList(results[0].value, "products"))
    } else {
      messages.push(
        `Products: ${results[0].reason?.message || "Could not load"}`,
      )
    }

    if (results[1].status === "fulfilled") {
      setInquiries(getList(results[1].value, "inquiries"))
    } else {
      messages.push(
        `Inquiries: ${results[1].reason?.message || "Could not load"}`,
      )
    }

    if (results[2].status === "fulfilled") {
      setMedia(getList(results[2].value, "media"))
    } else {
      messages.push(`Media: ${results[2].reason?.message || "Could not load"}`)
    }

    if (results[3].status === "fulfilled") {
      setPosts(getList(results[3].value, "posts"))
    } else {
      messages.push(`Posts: ${results[3].reason?.message || "Could not load"}`)
    }

    if (messages.length) {
      setError(messages.join(" | "))
    }

    setLoading(false)
  }, [token, call])

  useEffect(() => {
    if (token) load()
  }, [token, load])

  // Runs a request, shows a message, then reloads everything. Returns true on success.
  const runAction = async (path, options = {}, successMessage = "") => {
    setError("")
    setNotice("")

    try {
      await call(path, options)

      if (successMessage) setNotice(successMessage)

      await load()
      return true
    } catch (err) {
      setError(err.message || "The action could not be completed.")
      return false
    }
  }

  // ---------- Dashboard numbers ----------

  const newInquiries = inquiries.filter((item) => item.status === "new").length

  const publishedProducts = products.filter(
    (item) => item.status === "published" || item.active,
  ).length

  const publishedPosts = posts.filter(
    (item) => item.status === "published",
  ).length

  // Collections are just products grouped by their category name
  const categories = useMemo(() => {
    const groups = {}

    products.forEach((product) => {
      const category = product.category?.trim() || "Uncategorized"

      if (!groups[category]) groups[category] = []
      groups[category].push(product)
    })

    return Object.entries(groups)
  }, [products])

  // ---------- Products ----------

  const resetProductForm = () => {
    setProductEditor(null)
    setProductFiles([])

    setProductForm({
      name: "",
      tagline: "",
      description: "",
      category: "",
      price: "",
      compareAtPrice: "",
      order: String(products.length),
      active: true,
      featured: false,
      status: "draft",
    })
  }

  const editProduct = (product = null) => {
    if (!product) {
      resetProductForm()
      setProductEditor("new")
      return
    }

    setProductEditor(product._id)
    setProductFiles([])

    setProductForm({
      name: product.name || "",
      tagline: product.tagline || "",
      description: product.description || "",
      category: product.category || "",
      price: product.price ?? "",
      compareAtPrice: product.compareAtPrice ?? "",
      order: String(product.order ?? 0),
      active: Boolean(product.active),
      featured: Boolean(product.featured),
      status: product.status || "draft",
    })

    setTab("products")
  }

  const saveProduct = async (event) => {
    event.preventDefault()

    // FormData because images are uploaded together with the fields
    const body = new FormData()

    Object.entries(productForm).forEach(([key, value]) => {
      body.append(key, String(value))
    })

    productFiles.forEach((file) => {
      body.append("images", file)
    })

    const editing = productEditor && productEditor !== "new"

    const success = await runAction(
      editing ? `/admin/products/${productEditor}` : "/admin/products",
      {
        method: editing ? "PUT" : "POST",
        body,
      },
      editing ? "Product updated." : "Product created.",
    )

    if (success) resetProductForm()
  }

  const removeProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return

    await runAction(
      `/admin/products/${product._id}`,
      { method: "DELETE" },
      "Product deleted.",
    )
  }

  // ---------- Media library ----------

  const uploadMedia = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return

    const body = new FormData()
    files.forEach((file) => body.append("images", file))

    const success = await runAction(
      "/media",
      {
        method: "POST",
        body,
      },
      "Images uploaded successfully.",
    )

    // Clear the input so picking the same file again still fires onChange
    if (success) event.target.value = ""
  }

  const updateMedia = async (item) => {
    const filename = window.prompt("Image name", item.filename || "")

    if (filename === null) return

    const alt = window.prompt("Image alt text", item.alt || "")

    if (alt === null) return

    await runAction(
      `/media/${item._id}`,
      {
        method: "PATCH",
        body: { filename, alt },
      },
      "Media details updated.",
    )
  }

  const removeMedia = async (item) => {
    if (!window.confirm(`Delete "${item.filename}"?`)) return

    await runAction(
      `/media/${item._id}`,
      { method: "DELETE" },
      "Image deleted.",
    )
  }

  // ---------- Blog and promotions ----------

  const resetPostForm = () => {
    setPostEditor(null)
    setPostFile(null)

    setPostForm({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      type: "blog",
      status: "draft",
      seoTitle: "",
      seoDescription: "",
    })
  }

  const editPost = (post = null) => {
    if (!post) {
      resetPostForm()
      setPostEditor("new")
      return
    }

    setPostEditor(post._id)
    setPostFile(null)

    setPostForm({
      title: post.title || "",
      slug: post.slug || "",
      excerpt: post.excerpt || "",
      content: post.content || "",
      type: post.type || "blog",
      status: post.status || "draft",
      seoTitle: post.seoTitle || "",
      seoDescription: post.seoDescription || "",
    })
  }

  const savePost = async (event) => {
    event.preventDefault()

    const body = new FormData()

    Object.entries(postForm).forEach(([key, value]) => {
      body.append(key, String(value))
    })

    if (postFile) body.append("image", postFile)

    const editing = postEditor && postEditor !== "new"

    const success = await runAction(
      editing ? `/posts/admin/${postEditor}` : "/posts/admin",
      {
        method: editing ? "PATCH" : "POST",
        body,
      },
      editing ? "Post updated." : "Post created.",
    )

    if (success) resetPostForm()
  }

  const removePost = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return

    await runAction(
      `/posts/admin/${post._id}`,
      { method: "DELETE" },
      "Post deleted.",
    )
  }

  // Not signed in? Show the login form instead of the dashboard
  if (!token) {
    return <Login onLogin={handleLogin} />
  }

  // ---------- Sidebar items ----------

  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "products", label: "Products", icon: "▣" },
    { id: "media", label: "Media Library", icon: "▧" },
    { id: "posts", label: "Blog & Promotions", icon: "▤" },
    { id: "collections", label: "Collections", icon: "◇" },
    { id: "inquiries", label: "Inquiries", icon: "✉", count: newInquiries },
  ]

  const pageTitle =
    navigation.find((item) => item.id === tab)?.label || "Dashboard"

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a href="/" className="admin-brand">
          <span className="admin-brand-mark">N</span>
          <span>
            <strong>NR CREATION</strong>
            <small>ADMIN STUDIO</small>
          </span>
        </a>

        <div className="admin-side-label">WORKSPACE</div>

        <nav className="admin-side-nav">
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? "active" : ""}
              onClick={() => {
                setTab(item.id)
                setError("")
                setNotice("")
              }}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>

              {item.count > 0 && (
                <span className="admin-nav-count">{item.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <a href="/">↗ View website</a>

          <button type="button" onClick={logout}>
            ↪ Sign out
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">NR CREATION / ADMIN</span>
            <h1>{pageTitle}</h1>
          </div>

          <div className="admin-top-actions">
            <button type="button" onClick={load} disabled={loading}>
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>

            <span className="admin-user-avatar">A</span>
          </div>
        </header>

        {error && <div className="admin-alert-error">{error}</div>}
        {notice && <div className="admin-alert">{notice}</div>}

        {loading && <div className="admin-loading">Updating dashboard...</div>}

        {/* Dashboard tab */}
        {tab === "dashboard" && (
          <section className="admin-page">
            <div className="admin-welcome">
              <div>
                <span className="admin-eyebrow">YOUR WORKSPACE</span>
                <h2>Welcome back.</h2>
                <p>
                  Manage your products, content, media and customer inquiries.
                </p>
              </div>

              <button
                className="admin-primary-button"
                onClick={() => editProduct()}
              >
                + Add product
              </button>
            </div>

            <div className="admin-stats-grid">
              <article className="admin-stat-card">
                <span>Total products</span>
                <strong>{products.length}</strong>
                <small>Products in your catalogue</small>
              </article>

              <article className="admin-stat-card">
                <span>Published products</span>
                <strong>{publishedProducts}</strong>
                <small>Active or published products</small>
              </article>

              <article className="admin-stat-card">
                <span>Media files</span>
                <strong>{media.length}</strong>
                <small>Images in your library</small>
              </article>

              <article className="admin-stat-card">
                <span>New inquiries</span>
                <strong>{newInquiries}</strong>
                <small>{inquiries.length} total inquiries</small>
              </article>
            </div>

            <div className="admin-dashboard-grid">
              <section className="admin-panel">
                <div className="admin-section-heading">
                  <div>
                    <h2>Recent inquiries</h2>
                    <p>Latest messages from your customers.</p>
                  </div>

                  <button onClick={() => setTab("inquiries")}>View all</button>
                </div>

                {inquiries.slice(0, 5).length ? (
                  inquiries.slice(0, 5).map((item) => (
                    <article className="admin-list-row" key={item._id}>
                      <div>
                        <strong>{item.name}</strong>
                        <small>{formatDate(item.createdAt)}</small>
                        <p>{item.message}</p>
                      </div>

                      <span className={`admin-status ${item.status || "new"}`}>
                        {item.status || "new"}
                      </span>
                    </article>
                  ))
                ) : (
                  <div className="admin-empty">No inquiries yet.</div>
                )}
              </section>

              <section className="admin-panel">
                <h2>Quick actions</h2>
                <p className="admin-muted">Manage your website content.</p>

                <div className="admin-quick-actions">
                  <button onClick={() => editProduct()}>
                    <span>＋</span>
                    Add a product
                  </button>

                  <button onClick={() => setTab("media")}>
                    <span>▧</span>
                    Upload images
                  </button>

                  <button
                    onClick={() => {
                      resetPostForm()
                      setPostEditor("new")
                      setTab("posts")
                    }}
                  >
                    <span>＋</span>
                    Create a post
                  </button>

                  <button onClick={() => setTab("inquiries")}>
                    <span>✉</span>
                    View inquiries
                  </button>
                </div>
              </section>
            </div>
          </section>
        )}

        {/* Products tab */}
        {tab === "products" && (
          <section className="admin-page">
            <div className="admin-page-heading">
              <div>
                <span className="admin-eyebrow">CATALOGUE MANAGEMENT</span>
                <h2>Your products</h2>
                <p>Create and manage the products displayed on your website.</p>
              </div>

              <button
                className="admin-primary-button"
                onClick={() => editProduct()}
              >
                + Add product
              </button>
            </div>

            {productEditor && (
              <form className="admin-editor" onSubmit={saveProduct}>
                <div className="admin-editor-heading">
                  <div>
                    <h2>
                      {productEditor === "new"
                        ? "Create product"
                        : "Edit product"}
                    </h2>
                    <p>Enter your product details below.</p>
                  </div>

                  <button type="button" onClick={resetProductForm}>
                    ✕ Close
                  </button>
                </div>

                <div className="admin-form-grid">
                  <label>
                    Product name
                    <input
                      className="admin-input"
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm({ ...productForm, name: e.target.value })
                      }
                      maxLength={100}
                      required
                    />
                  </label>

                  <label>
                    Tagline
                    <input
                      className="admin-input"
                      value={productForm.tagline}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          tagline: e.target.value,
                        })
                      }
                      maxLength={160}
                    />
                  </label>

                  <label>
                    Category
                    <input
                      className="admin-input"
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          category: e.target.value,
                        })
                      }
                      placeholder="Neon signs, gifts, jewellery..."
                    />
                  </label>

                  <label>
                    Price
                    <input
                      className="admin-input"
                      type="number"
                      min="0"
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          price: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Compare at price
                    <input
                      className="admin-input"
                      type="number"
                      min="0"
                      value={productForm.compareAtPrice}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          compareAtPrice: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Display order
                    <input
                      className="admin-input"
                      type="number"
                      min="0"
                      value={productForm.order}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          order: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <label>
                  Description
                  <textarea
                    className="admin-input"
                    rows="5"
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Product images
                  <input
                    className="admin-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    onChange={(e) =>
                      setProductFiles(Array.from(e.target.files || []))
                    }
                  />
                  <small className="admin-muted">
                    Select up to 10 images. New images will upload with this
                    product.
                  </small>
                </label>

                <div className="admin-form-grid">
                  <label>
                    Publication status
                    <select
                      className="admin-input"
                      value={productForm.status}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>

                  <label>
                    Visibility
                    <select
                      className="admin-input"
                      value={String(productForm.active)}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          active: e.target.value === "true",
                        })
                      }
                    >
                      <option value="true">Visible</option>
                      <option value="false">Hidden</option>
                    </select>
                  </label>
                </div>

                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        featured: e.target.checked,
                      })
                    }
                  />
                  Feature this product
                </label>

                <div className="admin-form-actions">
                  <button className="admin-primary-button" type="submit">
                    Save product
                  </button>

                  <button type="button" onClick={resetProductForm}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="admin-product-grid">
              {products.map((product) => (
                <article className="admin-product-card" key={product._id}>
                  {product.images?.[0]?.url || product.image ? (
                    <img
                      src={product.images?.[0]?.url || product.image}
                      alt={product.name}
                    />
                  ) : (
                    <div className="admin-product-placeholder">NR</div>
                  )}

                  <div className="admin-product-card-content">
                    <span
                      className={`admin-status ${product.status || "draft"}`}
                    >
                      {product.status || (product.active ? "active" : "draft")}
                    </span>

                    <h3>{product.name}</h3>
                    <p>
                      {product.tagline || product.category || "No description"}
                    </p>

                    {product.price !== undefined && product.price !== null && (
                      <strong>
                        PKR {Number(product.price).toLocaleString()}
                      </strong>
                    )}

                    <div className="admin-row-actions">
                      <button onClick={() => editProduct(product)}>Edit</button>

                      <button
                        className="admin-danger-button"
                        onClick={() => removeProduct(product)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {!products.length && (
              <div className="admin-empty">
                No products found. Add your first product.
              </div>
            )}
          </section>
        )}

        {/* Media tab */}
        {tab === "media" && (
          <section className="admin-page">
            <div className="admin-page-heading">
              <div>
                <span className="admin-eyebrow">ASSET MANAGEMENT</span>
                <h2>Media library</h2>
                <p>Upload and manage your website images.</p>
              </div>
            </div>

            <section className="admin-upload-panel">
              <div>
                <h3>Upload images</h3>
                <p>Choose JPG, PNG, WEBP or AVIF images.</p>
              </div>

              <label className="admin-primary-button admin-file-button">
                + Choose images
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  hidden
                  onChange={uploadMedia}
                />
              </label>
            </section>

            <div className="admin-media-summary">
              <strong>{media.length} images</strong>
              <span>Stored in your media library</span>
            </div>

            <div className="admin-media-grid">
              {media.map((item) => (
                <article className="admin-media-card" key={item._id}>
                  <img
                    className="admin-media-image"
                    src={item.url}
                    alt={item.alt || item.filename || "Media"}
                  />

                  <div className="admin-media-info">
                    <strong>{item.filename || "Untitled image"}</strong>
                    <small>{item.format?.toUpperCase() || "IMAGE"}</small>

                    <div className="admin-media-actions">
                      <button onClick={() => updateMedia(item)}>
                        Edit details
                      </button>

                      <button
                        className="admin-danger-button"
                        onClick={() => removeMedia(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {!media.length && (
              <div className="admin-empty">
                Your media library is empty. Upload your first image.
              </div>
            )}
          </section>
        )}

        {/* Blog & promotions tab */}
        {tab === "posts" && (
          <section className="admin-page">
            <div className="admin-page-heading">
              <div>
                <span className="admin-eyebrow">CONTENT MANAGEMENT</span>
                <h2>Blog & promotions</h2>
                <p>Create blog articles and promotional posts.</p>
              </div>

              <button
                className="admin-primary-button"
                onClick={() => editPost()}
              >
                + Create post
              </button>
            </div>

            {postEditor && (
              <form className="admin-editor" onSubmit={savePost}>
                <div className="admin-editor-heading">
                  <div>
                    <h2>
                      {postEditor === "new" ? "Create post" : "Edit post"}
                    </h2>
                    <p>Write and publish your content.</p>
                  </div>

                  <button type="button" onClick={resetPostForm}>
                    ✕ Close
                  </button>
                </div>

                <label>
                  Post title
                  <input
                    className="admin-input"
                    value={postForm.title}
                    onChange={(e) =>
                      setPostForm({
                        ...postForm,
                        title: e.target.value,
                        slug: slugify(e.target.value),
                      })
                    }
                    maxLength={180}
                    required
                  />
                </label>

                <label>
                  Slug
                  <input
                    className="admin-input"
                    value={postForm.slug}
                    onChange={(e) =>
                      setPostForm({
                        ...postForm,
                        slug: slugify(e.target.value),
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Excerpt
                  <textarea
                    className="admin-input"
                    rows="3"
                    maxLength={400}
                    value={postForm.excerpt}
                    onChange={(e) =>
                      setPostForm({ ...postForm, excerpt: e.target.value })
                    }
                  />
                </label>

                <label>
                  Content
                  <textarea
                    className="admin-input"
                    rows="10"
                    maxLength={30000}
                    value={postForm.content}
                    onChange={(e) =>
                      setPostForm({ ...postForm, content: e.target.value })
                    }
                  />
                </label>

                <label>
                  Cover image
                  <input
                    className="admin-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => setPostFile(e.target.files?.[0] || null)}
                  />
                </label>

                <div className="admin-form-grid">
                  <label>
                    Content type
                    <select
                      className="admin-input"
                      value={postForm.type}
                      onChange={(e) =>
                        setPostForm({ ...postForm, type: e.target.value })
                      }
                    >
                      <option value="blog">Blog</option>
                      <option value="promotion">Promotion</option>
                    </select>
                  </label>

                  <label>
                    Status
                    <select
                      className="admin-input"
                      value={postForm.status}
                      onChange={(e) =>
                        setPostForm({ ...postForm, status: e.target.value })
                      }
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                </div>

                <label>
                  SEO title
                  <input
                    className="admin-input"
                    maxLength={180}
                    value={postForm.seoTitle}
                    onChange={(e) =>
                      setPostForm({ ...postForm, seoTitle: e.target.value })
                    }
                  />
                </label>

                <label>
                  SEO description
                  <textarea
                    className="admin-input"
                    rows="3"
                    maxLength={320}
                    value={postForm.seoDescription}
                    onChange={(e) =>
                      setPostForm({
                        ...postForm,
                        seoDescription: e.target.value,
                      })
                    }
                  />
                </label>

                <div className="admin-form-actions">
                  <button className="admin-primary-button" type="submit">
                    Save post
                  </button>

                  <button type="button" onClick={resetPostForm}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="admin-post-list">
              {posts.map((post) => (
                <article className="admin-post-card" key={post._id}>
                  {post.coverImage?.url && (
                    <img
                      src={post.coverImage.url}
                      alt={post.coverImage.alt || post.title}
                    />
                  )}

                  <div>
                    <span className={`admin-status ${post.status}`}>
                      {post.status}
                    </span>

                    <small>
                      {post.type || "blog"} · {formatDate(post.createdAt)}
                    </small>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>

                    <div className="admin-row-actions">
                      <button onClick={() => editPost(post)}>Edit</button>

                      <button
                        className="admin-danger-button"
                        onClick={() => removePost(post)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {!posts.length && (
              <div className="admin-empty">
                No posts yet. Create your first post.
              </div>
            )}
          </section>
        )}

        {/* Collections tab */}
        {tab === "collections" && (
          <section className="admin-page">
            <div className="admin-page-heading">
              <div>
                <span className="admin-eyebrow">PRODUCT ORGANIZATION</span>
                <h2>Collections</h2>
                <p>Product groups based on their assigned categories.</p>
              </div>
            </div>

            <div className="admin-alert admin-alert-inline">
              Collections are currently generated from product categories. Add
              or edit a product category in Products to organize your catalogue.
            </div>

            <div className="admin-collection-grid">
              {categories.map(([category, items]) => (
                <article className="admin-collection-card" key={category}>
                  <span className="admin-eyebrow">COLLECTION</span>
                  <h3>{category}</h3>
                  <p>{items.length} products</p>

                  <button onClick={() => setTab("products")}>
                    Manage products
                  </button>
                </article>
              ))}
            </div>

            {!categories.length && (
              <div className="admin-empty">
                No categories found. Add a category to your products.
              </div>
            )}
          </section>
        )}

        {/* Inquiries tab */}
        {tab === "inquiries" && (
          <section className="admin-page">
            <div className="admin-page-heading">
              <div>
                <span className="admin-eyebrow">CUSTOMER MESSAGES</span>
                <h2>Inquiries</h2>
                <p>
                  Review and manage messages submitted through your website.
                </p>
              </div>
            </div>

            <div className="admin-stats-grid admin-inquiry-stats">
              <article className="admin-stat-card">
                <span>Total inquiries</span>
                <strong>{inquiries.length}</strong>
              </article>

              <article className="admin-stat-card">
                <span>New</span>
                <strong>{newInquiries}</strong>
              </article>

              <article className="admin-stat-card">
                <span>Contacted</span>
                <strong>
                  {
                    inquiries.filter((item) => item.status === "contacted")
                      .length
                  }
                </strong>
              </article>

              <article className="admin-stat-card">
                <span>Completed</span>
                <strong>
                  {inquiries.filter((item) => item.status === "done").length}
                </strong>
              </article>
            </div>

            {inquiries.map((item) => (
              <article className="admin-inquiry-card" key={item._id}>
                <div className="admin-inquiry-content">
                  <div className="admin-inquiry-heading">
                    <h3>{item.name}</h3>

                    <span className={`admin-status ${item.status || "new"}`}>
                      {item.status || "new"}
                    </span>
                  </div>

                  <small>{formatDate(item.createdAt)}</small>

                  {item.phone && <p>Phone: {item.phone}</p>}

                  <p>{item.message}</p>
                </div>

                <div className="admin-inquiry-actions">
                  <select
                    className="admin-input"
                    value={item.status || "new"}
                    onChange={(e) =>
                      runAction(
                        `/admin/inquiries/${item._id}`,
                        {
                          method: "PATCH",
                          body: { status: e.target.value },
                        },
                        "Inquiry status updated.",
                      )
                    }
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="done">Done</option>
                  </select>

                  <button
                    className="admin-danger-button"
                    onClick={() => {
                      if (window.confirm("Delete this inquiry?")) {
                        runAction(
                          `/admin/inquiries/${item._id}`,
                          { method: "DELETE" },
                          "Inquiry deleted.",
                        )
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}

            {!inquiries.length && (
              <div className="admin-empty">
                No inquiries have been received.
              </div>
            )}
          </section>
        )}

        <footer className="admin-footer">
          NR CREATION ADMIN STUDIO
          <span>Content management system</span>
        </footer>
      </section>
    </main>
  )
}
