import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"

// UPWARD v1 is light-theme only (see project.md §3.2), so ThemeProvider
// (which can switch to dark via the "d" key / system preference) is not mounted.
document.documentElement.classList.remove("dark")

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
