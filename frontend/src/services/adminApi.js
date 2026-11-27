const API_URL = "/api"

export async function adminApi(path, options = {}) {
  const token = localStorage.getItem("nr_t")
  const isFormData = options.body instanceof FormData

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (response.status === 401) {
    localStorage.removeItem("nr_t")
    window.location.assign("/admin/login")
    throw new Error("Your admin session has expired.")
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed.")
  }

  return data
}
