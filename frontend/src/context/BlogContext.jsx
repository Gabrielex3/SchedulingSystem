import { useCallback, useEffect, useMemo, useState } from "react"
import { createBlogPost, deleteBlogPost, getBlogPosts, updateBlogPost } from "@/api/barbershopApi"
import { getApiErrorMessage } from "@/api/axiosClient"
import { BlogContext } from "@/context/blogContext.js"

export function BlogProvider({ children }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getBlogPosts()
      .then((items) => { if (active) setPosts(items) })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError, "No se pudieron cargar los artículos.")) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const addPost = useCallback(async (post) => {
    const newPost = await createBlogPost(post)
    setPosts((currentPosts) => [newPost, ...currentPosts])
    return newPost
  }, [])

  const updatePost = useCallback(async (id, changes) => {
    const updatedPost = await updateBlogPost(id, changes)
    setPosts((currentPosts) => currentPosts.map((post) => post.id === id ? updatedPost : post))
    return updatedPost
  }, [])

  const deletePost = useCallback(async (id) => {
    await deleteBlogPost(id)
    setPosts((currentPosts) => currentPosts.filter((post) => post.id !== id))
  }, [])

  const value = useMemo(() => ({ posts, loading, error, addPost, updatePost, deletePost }), [
    posts,
    loading,
    error,
    addPost,
    updatePost,
    deletePost,
  ])

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>
}
