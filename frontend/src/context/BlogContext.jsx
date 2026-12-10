import { useCallback, useMemo, useState } from "react"
import { posts as initialPosts } from "@/data/blog"
import { BlogContext } from "@/context/blogContext.js"

export function BlogProvider({ children }) {
  const [posts, setPosts] = useState(initialPosts)

  const addPost = useCallback((post) => {
    const newPost = { ...post, id: `post-${Date.now()}` }
    setPosts((currentPosts) => [newPost, ...currentPosts])
  }, [])

  const updatePost = useCallback((id, changes) => {
    setPosts((currentPosts) => currentPosts.map((post) => (
      post.id === id ? { ...post, ...changes } : post
    )))
  }, [])

  const deletePost = useCallback((id) => {
    setPosts((currentPosts) => currentPosts.filter((post) => post.id !== id))
  }, [])

  const value = useMemo(() => ({ posts, addPost, updatePost, deletePost }), [
    posts,
    addPost,
    updatePost,
    deletePost,
  ])

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>
}
