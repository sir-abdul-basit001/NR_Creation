import { Link } from "react-router-dom"

export default function About() {
  return (
    <main className="simple-page">
      <p className="eyebrow">About NR Creation</p>

      <h1>A small studio with a personal touch.</h1>

      <p>
        NR Creation designs personalised gifts, custom neon signs, engraved
        wallets, name jewellery and gift hampers.
      </p>

      <Link className="btn" to="/">
        Explore the website
      </Link>
    </main>
  )
}
