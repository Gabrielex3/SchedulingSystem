import { useState } from "react"
import { ArrowDownRight, ArrowUpRight, CalendarDays, MoreHorizontal, Pencil, Plus, Scissors, Trash2, UsersRound } from "lucide-react"
import { barbers, dateOffset, formatCLP, getInitialAppointments, services as initialServices } from "@/data/mockData"
import { formatPostDate } from "@/data/blog"
import { useBlog } from "@/context/useBlog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const metrics = [
  { label: "Ingresos del mes", value: "$1.284.000", change: "+12,8%", icon: ArrowUpRight, positive: true },
  { label: "Citas confirmadas", value: "184", change: "+8,2%", icon: CalendarDays, positive: true },
  { label: "Clientes nuevos", value: "32", change: "-2,4%", icon: UsersRound, positive: false },
  { label: "Ticket promedio", value: "$16.450", change: "+4,1%", icon: ArrowUpRight, positive: true },
]

const revenueBars = [38, 56, 44, 71, 53, 65, 48, 82, 61, 93, 73, 100]

export function AdminDashboard() {
  const [services, setServices] = useState(initialServices)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: "", description: "", duration: "", price: "" })
  const { posts, addPost, updatePost, deletePost } = useBlog()
  const [editingPost, setEditingPost] = useState(null)
  const [deletingPost, setDeletingPost] = useState(null)
  const [postForm, setPostForm] = useState({ title: "", category: "", date: dateOffset(0), read: "3", excerpt: "" })
  const appointments = getInitialAppointments()

  function openNewService() {
    setEditing("new")
    setForm({ name: "", description: "", duration: "", price: "" })
  }

  function openEditService(service) {
    setEditing(service.id)
    setForm({ name: service.name, description: service.description, duration: String(service.duration), price: String(service.price) })
  }

  function saveService(event) {
    event.preventDefault()
    const updated = { ...form, duration: Number(form.duration), price: Number(form.price) }
    if (editing === "new") {
      setServices((items) => [...items, { ...updated, id: `servicio-${Date.now()}` }])
    } else {
      setServices((items) => items.map((item) => item.id === editing ? { ...item, ...updated } : item))
    }
    setEditing(null)
  }

  function openNewPost() {
    setEditingPost("new")
    setPostForm({ title: "", category: "", date: dateOffset(0), read: "3", excerpt: "" })
  }

  function openEditPost(post) {
    setEditingPost(post.id)
    setPostForm({
      title: post.title,
      category: post.category,
      date: post.date,
      read: String(post.read),
      excerpt: post.excerpt,
    })
  }

  function savePost(event) {
    event.preventDefault()
    const updatedPost = {
      ...postForm,
      title: postForm.title.trim(),
      category: postForm.category.trim(),
      excerpt: postForm.excerpt.trim(),
      read: Number(postForm.read),
    }

    if (editingPost === "new") {
      addPost(updatedPost)
    } else {
      updatePost(editingPost, updatedPost)
    }
    setEditingPost(null)
  }

  function confirmDeletePost() {
    if (!deletingPost) return
    deletePost(deletingPost.id)
    setDeletingPost(null)
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-7xl px-5 py-12 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-primary">Administración</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">Panel general</h1>
          <p className="mt-2 text-sm text-muted-foreground">Así va Casa Norte durante este mes.</p>
        </div>
        <Button onClick={openNewService} className="gap-2"><Plus size={16} /> Nuevo servicio</Button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, change, icon: Icon, positive }) => (
          <Card key={label} className="interactive-card border-foreground/[0.08] bg-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{label}</p>
                <span className="flex size-8 items-center justify-center rounded-lg bg-foreground/[0.05] text-primary"><Icon size={16} /></span>
              </div>
              <p className="mt-4 text-2xl font-semibold tracking-tight">{value}</p>
              <p className={`mt-2 flex items-center gap-1 text-xs ${positive ? "text-emerald-700" : "text-rose-700"}`}>
                {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change}
                <span className="text-muted-foreground">vs. mes anterior</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="border-foreground/[0.08] bg-card">
          <CardHeader className="flex-row items-start justify-between">
            <div>
              <CardTitle>Ingresos</CardTitle>
              <CardDescription className="mt-1">Tendencia de los últimos 12 meses</CardDescription>
            </div>
            <Badge variant="outline">2026</Badge>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-2 border-b border-l border-foreground/[0.07] px-3 pb-0 pt-3">
              {revenueBars.map((height, index) => (
                <div key={index} className="group relative flex h-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-sm transition-colors ${index === revenueBars.length - 1 ? "bg-primary" : "bg-primary/25 group-hover:bg-primary/60"}`}
                    style={{ height: `${height}%` }}
                    title={`${height}% del máximo mensual`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between px-1 text-[10px] text-muted-foreground">
              {["Ene", "Mar", "May", "Jul", "Sep", "Nov"].map((month) => <span key={month}>{month}</span>)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-foreground/[0.08] bg-card">
          <CardHeader className="flex-row items-start justify-between">
            <div><CardTitle>Barberos</CardTitle><CardDescription className="mt-1">Equipo y ocupación de hoy</CardDescription></div>
            <Button variant="ghost" size="icon-sm" aria-label="Más opciones de barberos"><MoreHorizontal size={17} /></Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {barbers.map((barber, index) => (
              <div key={barber.id} className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-foreground/[0.06] text-xs font-medium text-primary">{barber.initials}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{barber.name}</p>
                  <p className="text-xs text-muted-foreground">{barber.title}</p>
                </div>
                <div className="w-20 text-right">
                  <p className="text-xs">{[82, 68, 54][index]}%</p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-foreground/[0.08]">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${[82, 68, 54][index]}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section id="servicios" className="mt-8 scroll-mt-24">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><h2 className="text-xl font-medium">Servicios</h2><p className="mt-1 text-sm text-muted-foreground">Administra el catálogo y sus precios.</p></div>
          <Button variant="outline" size="sm" onClick={openNewService} className="gap-1.5"><Plus size={14} /> Agregar</Button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {services.map((service) => (
            <Card key={service.id} className="interactive-card border-foreground/[0.08] bg-card">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Scissors size={16} /></span>
                  <Button variant="ghost" size="icon-sm" aria-label={`Editar ${service.name}`} onClick={() => openEditService(service)}><MoreHorizontal size={16} /></Button>
                </div>
                <h3 className="mt-4 font-medium">{service.name}</h3>
                <p className="mt-1 min-h-10 text-xs leading-5 text-muted-foreground">{service.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-foreground/[0.07] pt-3">
                  <span className="text-sm font-semibold text-primary">{formatCLP(service.price)}</span>
                  <span className="text-xs text-muted-foreground">{service.duration} min</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="blog" className="mt-8 scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-medium">Blog</h2>
            <p className="mt-1 text-sm text-muted-foreground">Crea, edita o elimina artículos publicados.</p>
          </div>
          <Button variant="outline" size="sm" onClick={openNewPost} className="gap-1.5">
            <Plus size={14} /> Nuevo artículo
          </Button>
        </div>
        {posts.length > 0 ? (
          <ul className="divide-y divide-border border-y border-border">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-medium tracking-tight">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {post.category} · {formatPostDate(post.date)} · {post.read} min de lectura
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEditPost(post)} aria-label={`Editar ${post.title}`}>
                    <Pencil size={14} /> Editar
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDeletingPost(post)} aria-label={`Eliminar ${post.title}`} className="text-destructive hover:text-destructive">
                    <Trash2 size={14} /> Eliminar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-y border-border py-8 text-sm text-muted-foreground">Todavía no hay artículos. Crea uno para comenzar.</p>
        )}
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div><h2 className="text-xl font-medium">Citas de hoy</h2><p className="mt-1 text-sm text-muted-foreground">Actividad reciente de la barbería.</p></div>
          <Badge variant="outline">{appointments.length} reservas</Badge>
        </div>
        <Card className="overflow-x-auto border-foreground/[0.08] bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-foreground/[0.07] text-xs text-muted-foreground">
              <tr><th className="px-5 py-3 font-medium">Cliente</th><th className="px-5 py-3 font-medium">Servicio</th><th className="px-5 py-3 font-medium">Barbero</th><th className="px-5 py-3 font-medium">Hora</th><th className="px-5 py-3 font-medium">Estado</th></tr>
            </thead>
            <tbody className="divide-y divide-foreground/[0.05]">
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-5 py-3.5 font-medium">{appointment.client}</td><td className="px-5 py-3.5 text-muted-foreground">{appointment.service}</td><td className="px-5 py-3.5 text-muted-foreground">{appointment.barber}</td><td className="px-5 py-3.5 tabular-nums">{appointment.time}</td><td className="px-5 py-3.5"><Badge>{appointment.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      <Dialog open={editing !== null} onOpenChange={(open) => { if (!open) setEditing(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Nuevo servicio" : "Editar servicio"}</DialogTitle>
            <DialogDescription>Define nombre, duración y precio del catálogo.</DialogDescription>
          </DialogHeader>
          <form id="service-form" onSubmit={saveService} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="service-name">Nombre</Label><Input id="service-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></div>
            <div className="space-y-2"><Label htmlFor="service-description">Descripción</Label><Input id="service-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label htmlFor="service-duration">Duración (min)</Label><Input id="service-duration" type="number" min="15" step="15" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="service-price">Precio (CLP)</Label><Input id="service-price" type="number" min="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></div>
            </div>
          </form>
          <DialogFooter>
            {editing !== "new" && <Button variant="destructive" className="sm:mr-auto" onClick={() => { setServices((items) => items.filter((item) => item.id !== editing)); setEditing(null) }}>Eliminar</Button>}
            <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button type="submit" form="service-form">Guardar servicio</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editingPost !== null} onOpenChange={(open) => { if (!open) setEditingPost(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPost === "new" ? "Nuevo artículo" : "Editar artículo"}</DialogTitle>
            <DialogDescription>El contenido se actualizará también en la portada y en el blog.</DialogDescription>
          </DialogHeader>
          <form id="blog-form" onSubmit={savePost} className="max-h-[65vh] space-y-4 overflow-y-auto px-1">
            <div className="space-y-2">
              <Label htmlFor="blog-title">Título</Label>
              <Input id="blog-title" value={postForm.title} onChange={(event) => setPostForm({ ...postForm, title: event.target.value })} required maxLength={120} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="blog-category">Categoría</Label>
                <Input id="blog-category" value={postForm.category} onChange={(event) => setPostForm({ ...postForm, category: event.target.value })} required maxLength={40} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blog-date">Fecha</Label>
                <Input id="blog-date" type="date" value={postForm.date} onChange={(event) => setPostForm({ ...postForm, date: event.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="blog-read">Lectura (minutos)</Label>
              <Input id="blog-read" type="number" min="1" max="60" value={postForm.read} onChange={(event) => setPostForm({ ...postForm, read: event.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="blog-excerpt">Extracto</Label>
              <textarea
                id="blog-excerpt"
                value={postForm.excerpt}
                onChange={(event) => setPostForm({ ...postForm, excerpt: event.target.value })}
                required
                maxLength={240}
                rows={4}
                className="w-full resize-y rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPost(null)}>Cancelar</Button>
            <Button type="submit" form="blog-form">Guardar artículo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deletingPost)} onOpenChange={(open) => { if (!open) setDeletingPost(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar artículo?</DialogTitle>
            <DialogDescription>
              {deletingPost ? `Se eliminará “${deletingPost.title}” del blog y de la portada.` : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingPost(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmDeletePost}>Eliminar artículo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
