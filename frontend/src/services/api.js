import axios from "axios"

const api = axios.create({
  baseURL: "/api",
  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nr_t")

  if (token && config.url?.startsWith("/admin")) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      window.location.pathname.startsWith("/admin")
    ) {
      localStorage.removeItem("nr_t")
    }

    return Promise.reject(error)
  },
)

export default api
export { api }
