import { useState } from "react"
import api from "../services/api.js"

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    message: "",
  })

  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)

  function update(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }))
  }

  async function submit(event) {
    event.preventDefault()

    setLoading(true)
    setStatus("")

    try {
      await api.post("/inquiries", form)

      setStatus("Your inquiry has been sent successfully.")

      setForm({
        name: "",
        phone: "",
        message: "",
      })

      const whatsapp = import.meta.env.VITE_WHATSAPP

      if (whatsapp) {
        const message = encodeURIComponent(
          `Hi, I'm ${form.name}. ${form.message}`,
        )

        window.open(
          `https://wa.me/${whatsapp}?text=${message}`,
          "_blank",
          "noopener",
        )
      }
    } catch (error) {
      setStatus(
        error.response?.data?.error ||
          "Unable to send your inquiry. Please try again.",
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="simple-page">
      <p className="eyebrow">Contact</p>

      <h1>Tell us what to make.</h1>

      <form className="contact-form" onSubmit={submit}>
        <label>
          Your name
          <input
            name="name"
            value={form.name}
            onChange={update}
            maxLength={80}
            required
          />
        </label>

        <label>
          Phone or WhatsApp
          <input
            name="phone"
            value={form.phone}
            onChange={update}
            maxLength={25}
          />
        </label>

        <label>
          Your idea
          <textarea
            name="message"
            value={form.message}
            onChange={update}
            maxLength={1000}
            rows={5}
            required
          />
        </label>

        <button className="btn" disabled={loading}>
          {loading ? "Sending..." : "Send inquiry"}
        </button>

        {status && <p role="status">{status}</p>}
      </form>
    </main>
  )
}
