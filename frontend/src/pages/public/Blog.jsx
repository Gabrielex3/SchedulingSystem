import { formatDate } from "@/lib/formatters"
import { useBlog } from "@/context/useBlog"

export function PostList({ limit }) {
  const { posts, loading, error } = useBlog()
  const visiblePosts = limit === undefined ? posts : posts.slice(0, limit)

  if (loading) return <p className="py-6 text-sm text-muted-foreground">Cargando artículos…</p>
  if (error) return <p role="alert" className="py-6 text-sm text-destructive">{error}</p>
  if (!visiblePosts.length) return <p className="border-y border-border py-8 text-sm text-muted-foreground">No hay artículos publicados todavía.</p>

  return (
    <ul className="divide-y divide-border border-y border-border">
      {visiblePosts.map((post) => (
        <li key={post.id} className="grid gap-3 py-6 md:grid-cols-[180px_1fr] md:gap-8">
          <time dateTime={post.date} className="text-sm text-muted-foreground">
            {formatDate(post.date, { day: "numeric", month: "long", year: "numeric" })}
          </time>
          <article>
            <h2 className="font-heading text-2xl font-medium tracking-tight">{post.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
            <p className="mt-3 text-xs text-muted-foreground">{post.category}, {post.read} min de lectura</p>
          </article>
        </li>
      ))}
    </ul>
  )
}

export function Blog() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
      <h1 className="font-heading text-5xl font-semibold leading-[1.02] tracking-tighter sm:text-7xl">Blog</h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        Consejos de nuestros barberos sobre cortes, barba y cuidado diario.
      </p>
      <section className="mt-12" aria-label="Artículos del blog">
        <PostList />
      </section>
    </main>
  )
}
