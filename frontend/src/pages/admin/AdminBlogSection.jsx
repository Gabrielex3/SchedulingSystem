import { useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { getApiErrorMessage } from "@/api/axiosClient"
import { useBlog } from "@/context/useBlog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatDate, todayAsISODate } from "@/lib/formatters"

const blankPost = () => ({ title: "", category: "", date: todayAsISODate(), read: "3", excerpt: "" })

export function AdminBlogSection() {
  const { posts, loading, error: loadError, addPost, updatePost, deletePost } = useBlog()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [form, setForm] = useState(blankPost)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  function openEditor(post) {
    setEditing(post?.id ?? "new")
    setForm(post ? {
      title: post.title,
      category: post.category,
      date: post.date,
      read: String(post.read),
      excerpt: post.excerpt,
    } : blankPost())
    setError("")
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    const post = { ...form, title: form.title.trim(), category: form.category.trim(), excerpt: form.excerpt.trim(), read: Number(form.read) }
    try {
      if (editing === "new") await addPost(post)
      else await updatePost(editing, post)
      setEditing(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo guardar el artículo."))
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!deleting) return
    setSaving(true)
    setError("")
    try {
      await deletePost(deleting.id)
      setDeleting(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo eliminar el artículo."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-10" id="blog">
      <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="font-heading text-2xl font-medium">Blog</h2><p className="mt-1 text-sm text-muted-foreground">Publicaciones cargadas desde el backend.</p></div><Button variant="outline" size="sm" onClick={() => openEditor(null)} className="gap-1.5"><Plus size={14} /> Nuevo artículo</Button></div>
      {loadError && <p role="alert" className="mb-3 text-sm text-destructive">{loadError}</p>}
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
      {loading ? <p className="text-sm text-muted-foreground">Cargando artículos…</p> : posts.length ? (
        <ul className="divide-y divide-border border-y border-border">
          {posts.map((post) => <li key={post.id} className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"><div className="min-w-0"><h3 className="font-medium">{post.title}</h3><p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p><p className="mt-2 text-xs text-muted-foreground">{post.category} · {formatDate(post.date, { day: "numeric", month: "long", year: "numeric" })} · {post.read} min</p></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => openEditor(post)}><Pencil size={14} /> Editar</Button><Button variant="outline" size="sm" onClick={() => setDeleting(post)} className="text-destructive"><Trash2 size={14} /> Eliminar</Button></div></li>)}
        </ul>
      ) : <p className="border-y border-border py-8 text-sm text-muted-foreground">Todavía no hay artículos.</p>}

      <Dialog open={editing !== null} onOpenChange={(open) => { if (!open && !saving) setEditing(null) }}>
        <DialogContent><DialogHeader><DialogTitle>{editing === "new" ? "Nuevo artículo" : "Editar artículo"}</DialogTitle><DialogDescription>El contenido se publicará en la página del blog.</DialogDescription></DialogHeader>
          <form id="blog-form" onSubmit={save} className="max-h-[65vh] space-y-4 overflow-y-auto px-1">
            <div className="space-y-2"><Label htmlFor="post-title">Título</Label><Input id="post-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required maxLength={120} /></div>
            <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="post-category">Categoría</Label><Input id="post-category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required maxLength={40} /></div><div className="space-y-2"><Label htmlFor="post-date">Fecha</Label><Input id="post-date" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></div></div>
            <div className="space-y-2"><Label htmlFor="post-read">Lectura (minutos)</Label><Input id="post-read" type="number" min="1" max="60" value={form.read} onChange={(event) => setForm({ ...form, read: event.target.value })} required /></div>
            <div className="space-y-2"><Label htmlFor="post-excerpt">Extracto</Label><textarea id="post-excerpt" value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} required maxLength={240} rows={4} className="w-full resize-y rounded-xl border border-input bg-card px-3.5 py-3 text-sm" /></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </form>
          <DialogFooter><Button variant="outline" disabled={saving} onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" form="blog-form" disabled={saving}>{saving ? "Guardando…" : "Guardar artículo"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open && !saving) setDeleting(null) }}>
        <DialogContent><DialogHeader><DialogTitle>¿Eliminar artículo?</DialogTitle><DialogDescription>{deleting ? `Se eliminará “${deleting.title}” del blog y de la portada.` : ""}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" disabled={saving} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={saving} onClick={remove}>Eliminar artículo</Button></DialogFooter></DialogContent>
      </Dialog>
    </section>
  )
}
