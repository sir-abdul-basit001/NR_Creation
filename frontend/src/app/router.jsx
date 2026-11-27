import { createBrowserRouter } from "react-router-dom"

import MainLayout from "../layouts/MainLayout.jsx"
import AdminLayout from "../layouts/AdminLayout.jsx"

import Home from "../pages/Home.jsx"
import About from "../pages/About.jsx"
import Collections from "../pages/Collections.jsx"
import Gallery from "../pages/Gallery.jsx"
import Contact from "../pages/Contact.jsx"
import NotFound from "../pages/NotFound.jsx"

import AdminPage from "../features/admin/pages/AdminPage.jsx"

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/about",
        element: <About />,
      },
      {
        path: "/collections",
        element: <Collections />,
      },
      {
        path: "/gallery",
        element: <Gallery />,
      },
      {
        path: "/contact",
        element: <Contact />,
      },
    ],
  },

  {
    element: <AdminLayout />,
    children: [
      {
        path: "/admin/*",
        element: <AdminPage />,
      },
    ],
  },

  {
    path: "*",
    element: <NotFound />,
  },
])
