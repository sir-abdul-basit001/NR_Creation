import { useEffect, useState } from "react"

import Navbar from "../components/layout/Navbar"
import Footer from "../components/layout/Footer"
import Toast from "../components/layout/Toast"

const FALLBACK = [
  {
    name: "Custom Neon Signs",
    tagline: "Your name or phrase, lit.",
  },
  {
    name: "Engraved Wallets",
    tagline: "Initials that last.",
  },
  {
    name: "Name Jewellery",
    tagline: "Worn close, spelled your way.",
  },
  {
    name: "Gift Hampers",
    tagline: "Curated and wrapped.",
  },
]

const INSTAGRAM_URL = "https://www.instagram.com/nrcreation2922/"
const FACEBOOK_URL = "https://www.facebook.com/Narmeencraft"
const PORTFOLIO_URL = "https://portfolio-five-drab-14.vercel.app/"

const getList = (data, key) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.[key])) return data[key]
  if (Array.isArray(data?.data?.[key])) return data.data[key]
  if (Array.isArray(data?.data)) return data.data
  return []
}

const getProductImage = (product) => {
  return product.images?.[0]?.url || product.image || product.images?.[0] || ""
}

const getPostImage = (post) => {
  return post.coverImage?.url || post.image?.url || post.image || ""
}

const loadScript = (src) =>
  new Promise((resolve) => {
    const existing = document.querySelector(`script[data-nr-script="${src}"]`)

    if (existing) {
      resolve()
      return
    }

    const script = document.createElement("script")

    script.src = src
    script.dataset.nrScript = src
    script.onload = resolve
    script.onerror = resolve

    document.body.appendChild(script)
  })

export default function Home() {
  const [products, setProducts] = useState(null)
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)

  // Fetch published products and blog posts from the backend.
  useEffect(() => {
    let active = true

    const loadContent = async () => {
      const [productResult, postResult] = await Promise.allSettled([
        fetch("/api/products"),
        fetch("/api/posts"),
      ])

      if (!active) return

      if (productResult.status === "fulfilled" && productResult.value.ok) {
        const data = await productResult.value.json()
        const productList = getList(data, "products")

        setProducts(productList.length ? productList : FALLBACK)
      } else {
        setProducts(FALLBACK)
      }

      if (postResult.status === "fulfilled" && postResult.value.ok) {
        const data = await postResult.value.json()
        setPosts(getList(data, "posts"))
      } else {
        setPosts([])
      }

      setPostsLoading(false)
    }

    loadContent()

    return () => {
      active = false
    }
  }, [])

  // Load the existing website scripts after products are available.
  useEffect(() => {
    if (!products || window.__nrScriptsLoaded) return

    window.__nrScriptsLoaded = true

    window.NR_ITEMS = products.map((product) => product.name)
    window.NR_WA = import.meta.env.VITE_WHATSAPP || ""
    ;(async () => {
      for (const name of [
        "main",
        "three-scene",
        "animations",
        "interactions",
      ]) {
        await loadScript(`/js/${name}.js`)
      }
    })()
  }, [products])

  if (!products) return null

  const realProducts = products.filter((product) => product._id || product.slug)

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="cursor" aria-hidden="true" />

      <Navbar />

      <main id="main">
        {/* Hero section */}
        <section id="hero" className="hero">
          <canvas id="scene" aria-hidden="true" />

          <div className="hero-copy">
            <p className="eyebrow">Custom gifts · Neon signs</p>

            <h1 className="split">
              <span>Made for</span>{" "}
              <span>
                <em>your</em>
              </span>{" "}
              <span>moment.</span>
            </h1>

            <div className="cta">
              <a href="#contact" className="btn" data-nav>
                Start your order
              </a>

              <a href="#collections" className="btn ghost" data-nav>
                Explore collections
              </a>
            </div>
          </div>

          <p className="hint">Move your mouse · Scroll to explore</p>
        </section>

        {/* Introduction */}
        <section id="intro" className="sec center">
          <p className="eyebrow">Brand introduction</p>

          <h2 className="reveal big">
            Gifts that carry a name, a feeling, a <em>glow</em>.
          </h2>
        </section>

        {/* About */}
        <section id="about" className="sec two">
          <div
            className="plate parallax"
            role="img"
            aria-label="NR Creation workshop"
          >
            <span>
              Add workshop photo
              <br />
              <small>
                <img src="../assets/01.jpg" alt="" />
              </small>
            </span>
          </div>

          <div>
            <p className="eyebrow">About NR Creation</p>

            <h2 className="reveal">A small studio with a personal touch.</h2>

            <p className="reveal">
              NR Creation designs personalised gifts, including neon signs,
              engraved wallets, name jewellery and gift hampers. Every piece is
              arranged with care and attention to your ideas.
            </p>
          </div>
        </section>

        {/* Collections */}
        <section id="collections" className="hgal">
          <div className="hgal-head">
            <p className="eyebrow">Featured collections</p>

            <h2>Four ways to say it.</h2>
          </div>

          <div className="track">
            {products.map((product, index) => {
              const image = getProductImage(product)

              return (
                <article
                  className="card tilt live-product-card"
                  key={product._id || product.slug || product.name || index}
                >
                  {image ? (
                    <img
                      className="live-product-image"
                      src={image}
                      alt={product.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="live-image-placeholder">NR CREATION</div>
                  )}

                  <div className="live-product-content">
                    <i>{String(index + 1).padStart(2, "0")}</i>

                    <h3>{product.name}</h3>

                    <p>
                      {product.tagline ||
                        product.description ||
                        "Made with a personal touch."}
                    </p>

                    {product.price !== undefined && product.price !== null && (
                      <p className="live-product-price">
                        PKR {Number(product.price).toLocaleString("en-PK")}
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Latest products from Admin */}
        {realProducts.length > 0 && (
          <section className="sec live-products-section">
            <div className="live-section-heading">
              <div>
                <p className="eyebrow">Made with care</p>
                <h2 className="reveal">Our latest creations.</h2>
              </div>

              <a href="#contact" className="btn ghost">
                Order yours
              </a>
            </div>

            <div className="live-products-grid">
              {realProducts.slice(0, 8).map((product) => {
                const image = getProductImage(product)

                return (
                  <article
                    className="live-product-card"
                    key={product._id || product.slug}
                  >
                    <div className="live-product-media">
                      {image ? (
                        <img src={image} alt={product.name} loading="lazy" />
                      ) : (
                        <div className="live-image-placeholder">
                          NR CREATION
                        </div>
                      )}
                    </div>

                    <div className="live-product-content">
                      <p className="eyebrow">
                        {product.category || "NR Creation"}
                      </p>

                      <h3>{product.name}</h3>

                      <p>
                        {product.tagline ||
                          product.description ||
                          "Created especially for you."}
                      </p>

                      {product.price !== undefined &&
                        product.price !== null && (
                          <strong className="live-product-price">
                            PKR {Number(product.price).toLocaleString("en-PK")}
                          </strong>
                        )}

                      <a href="#contact" className="live-order-link">
                        Enquire about this product
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {/* Latest blog posts from Admin */}
        <section id="journal" className="sec live-journal">
          <div className="live-section-heading">
            <div>
              <p className="eyebrow">Stories and updates</p>
              <h2 className="reveal">Latest from NR Creation.</h2>
              <p>Discover our latest updates, ideas and creative work.</p>
            </div>
          </div>

          {postsLoading ? (
            <p className="note">Loading latest updates...</p>
          ) : posts.length > 0 ? (
            <div className="live-posts-grid">
              {posts.slice(0, 6).map((post) => {
                const image = getPostImage(post)

                return (
                  <article
                    className="live-post-card"
                    key={post._id || post.slug || post.title}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={post.coverImage?.alt || post.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="live-image-placeholder">NR CREATION</div>
                    )}

                    <div className="live-post-content">
                      <span className="live-post-type">
                        {post.type || "Update"}
                      </span>

                      <h3>{post.title}</h3>

                      <p>
                        {post.excerpt ||
                          post.content?.slice(0, 150) ||
                          "Explore the latest from NR Creation."}
                      </p>

                      {post.publishedAt && (
                        <time dateTime={post.publishedAt}>
                          {new Date(post.publishedAt).toLocaleDateString(
                            "en-PK",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </time>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="note">
              New stories and updates will appear here soon.
            </p>
          )}
        </section>

        {/* Gift preview */}
        <section id="gifts" className="sec two rev">
          <div>
            <p className="eyebrow">Customised gifts</p>

            <h2 className="reveal">Type a name. Preview the idea.</h2>

            <label htmlFor="giftName" className="lbl">
              Your text <small>(demo preview only)</small>
            </label>

            <input
              id="giftName"
              maxLength={14}
              placeholder="e.g. Narmeen"
              autoComplete="off"
            />

            <div className="swatches" role="group" aria-label="Glow colour">
              <button
                type="button"
                data-c="#ff3d8b"
                aria-label="Pink"
                style={{ "--c": "#ff3d8b" }}
              />

              <button
                type="button"
                data-c="#ffb347"
                aria-label="Amber"
                style={{ "--c": "#ffb347" }}
              />

              <button
                type="button"
                data-c="#4fd1ff"
                aria-label="Blue"
                style={{ "--c": "#4fd1ff" }}
              />
            </div>
          </div>

          <div className="plate dark">
            <span id="preview" className="neon-text">
              NR
            </span>
          </div>
        </section>

        {/* Neon section */}
        <section id="neon" className="sec neonsec">
          <p className="eyebrow">Neon signs</p>

          <h2 className="reveal big">
            Light that <em>speaks</em>.
          </h2>

          <button className="btn" id="flick" type="button" aria-pressed="true">
            Toggle glow
          </button>
        </section>

        {/* Product showcase */}
        <section id="showcase" className="sec">
          <p className="eyebrow">Product showcase</p>

          <h2 className="reveal">Browse the range.</h2>

          <div
            className="tabs"
            role="tablist"
            aria-label="Product categories"
          />

          <div className="stage">
            <div className="panel" id="panel" aria-live="polite" />
          </div>

          <p className="note">
            Explore our personalised gift collection. Contact us on WhatsApp for
            product details and prices.
          </p>
        </section>

        {/* Process */}
        <section id="process" className="sec">
          <p className="eyebrow">Creative process</p>

          <h2 className="reveal">From idea to doorstep.</h2>

          <ol className="steps">
            <li>
              <b>Share</b>
              Tell us your idea.
            </li>

            <li>
              <b>Design</b>
              We sketch a preview.
            </li>

            <li>
              <b>Craft</b>
              Made with care.
            </li>

            <li>
              <b>Deliver</b>
              Packed with care.
            </li>
          </ol>
        </section>

        {/* Contact */}
        <section id="contact" className="sec two">
          <div>
            <p className="eyebrow">Contact</p>

            <h2 className="reveal">Tell us what to make.</h2>

            <p>
              Share your idea with us. We will help you create something
              personal.
            </p>
          </div>

          <form id="form" noValidate>
            <label>
              Name
              <input name="n" type="text" autoComplete="name" required />
            </label>

            <label>
              Phone / WhatsApp (optional)
              <input name="p" type="tel" maxLength={25} autoComplete="tel" />
            </label>

            <label>
              Your idea
              <textarea name="m" rows={4} required />
            </label>

            <button className="btn" type="submit">
              Send via WhatsApp
            </button>

            <p className="note">Orders are finalised through WhatsApp.</p>
          </form>
        </section>
      </main>

      <Footer />

      <Toast />
    </>
  )
}
