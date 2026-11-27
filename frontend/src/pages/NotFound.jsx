import { Link } from "react-router-dom"

export default function NotFound() {
  return (
    <main className="simple-page">
      <p className="eyebrow">404</p>

      <h1>Page not found.</h1>

      <Link className="btn" to="/">
        Return home
      </Link>
    </main>
  )
}
