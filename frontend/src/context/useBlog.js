import { useContext } from "react"
import { BlogContext } from "@/context/blogContext.js"

export function useBlog() {
  const context = useContext(BlogContext)
  if (!context) throw new Error("useBlog debe usarse dentro de BlogProvider")
  return context
}
