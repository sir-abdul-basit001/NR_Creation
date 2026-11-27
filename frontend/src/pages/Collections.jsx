import { useEffect, useState } from "react"
import api from "../services/api.js"

const fallback = [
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

export default function Collections() {
  const [items, setItems] = useState(fallback)

  useEffect(() => {
    api
      .get("/products")
      .then((response) => {
        if (response.data?.length) {
          setItems(response.data)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <main className="simple-page">
      <p className="eyebrow">The collection</p>

      <h1>Made personal.</h1>

      <div className="simple-grid">
        {items.map((item, index) => (
          <article className="simple-card" key={item._id || item.name}>
            <small>{String(index + 1).padStart(2, "0")}</small>

            <h2>{item.name}</h2>

            <p>{item.tagline}</p>
          </article>
        ))}
      </div>
    </main>
  )
}
