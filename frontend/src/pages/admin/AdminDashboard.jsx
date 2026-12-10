import { useEffect, useState } from "react"
import { CalendarDays, Pencil, Plus, Scissors, Trash2, UsersRound } from "lucide-react"
import { getApiErrorMessage } from "@/api/axiosClient"
import { AdminBlogSection } from "@/pages/admin/AdminBlogSection"
import {
  createBarberProfile,
  createService,
  deleteBarberProfile,
  deleteService,
  getAdminDashboard,
  updateBarberProfile,
  updateService,
} from "@/api/barbershopApi"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatCLP, formatDate } from "@/lib/formatters"

const emptyBarber = { name: "", email: "", phone: "", description: "", experienceYears: "", services: "" }
const emptyService = { name: "", description: "", duration: "", price: "" }

export function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [barberEditor, setBarberEditor] = useState(null)
  const [barberForm, setBarberForm] = useState(emptyBarber)
  const [serviceEditor, setServiceEditor] = useState(null)
  const [serviceForm, setServiceForm] = useState(emptyService)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getAdminDashboard()
      .then((data) => { if (active) setDashboard(data) })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError, "No se pudo cargar el panel.")) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function editBarber(barber) {
    setBarberEditor(barber?.id ?? "new")
    setBarberForm(barber ? {
      name: barber.name ?? "",
      email: barber.email ?? "",
      phone: barber.phone ?? "",
      description: barber.description ?? "",
      experienceYears: String(barber.experienceYears ?? ""),
      services: (barber.services ?? []).map((service) => service.name).join(", "),
    } : emptyBarber)
  }

  async function saveBarber(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    const body = {
      ...barberForm,
      experienceYears: Number(barberForm.experienceYears),
      services: barberForm.services.split(",").map((name) => name.trim()).filter(Boolean),
    }
    try {
      const barber = barberEditor === "new"
        ? await createBarberProfile(body)
        : await updateBarberProfile(barberEditor, body)
      setDashboard((current) => ({
        ...current,
        barbers: barberEditor === "new"
          ? [...(current.barbers ?? []), barber]
          : (current.barbers ?? []).map((item) => item.id === barber.id ? barber : item),
      }))
      setBarberEditor(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo guardar el perfil de barbero."))
    } finally {
      setSaving(false)
    }
  }

  async function removeBarber(id) {
    if (!window.confirm("¿Eliminar este perfil de barbero? El servidor debe conservar las reservas e historial asociados.")) return
    setError("")
    try {
      await deleteBarberProfile(id)
      setDashboard((current) => ({ ...current, barbers: current.barbers.filter((barber) => barber.id !== id) }))
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo eliminar el perfil."))
    }
  }

  function editService(service) {
    setServiceEditor(service?.id ?? "new")
    setServiceForm(service ? {
      name: service.name,
      description: service.description,
      duration: String(service.duration),
      price: String(service.price),
    } : emptyService)
  }

  async function saveService(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    const body = { ...serviceForm, duration: Number(serviceForm.duration), price: Number(serviceForm.price) }
    try {
      const service = serviceEditor === "new"
        ? await createService(body)
        : await updateService(serviceEditor, body)
      setDashboard((current) => ({
        ...current,
        services: serviceEditor === "new"
          ? [...(current.services ?? []), service]
          : (current.services ?? []).map((item) => item.id === service.id ? service : item),
      }))
      setServiceEditor(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo guardar el servicio."))
    } finally {
      setSaving(false)
    }
  }

  async function removeService(id) {
    if (!window.confirm("¿Eliminar este servicio del catálogo?")) return
    setError("")
    try {
      await deleteService(id)
      setDashboard((current) => ({ ...current, services: current.services.filter((service) => service.id !== id) }))
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo eliminar el servicio."))
    }
  }

  if (loading) return <main className="mx-auto max-w-7xl px-5 py-12 text-sm text-muted-foreground">Cargando panel…</main>
  const barbers = dashboard?.barbers ?? []
  const services = dashboard?.services ?? []
  const appointments = dashboard?.appointments ?? []
  const metrics = dashboard?.metrics ?? []

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-7xl px-5 py-12 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div><p className="text-xs font-medium text-primary">Administración</p><h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Panel de la barbería</h1><p className="mt-2 text-sm text-muted-foreground">Métricas, equipo, catálogo y reservas.</p></div>
        <Button onClick={() => editBarber(null)} className="gap-2"><Plus size={16} /> Crear perfil de barbero</Button>
      </div>
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Métricas de la barbería">
        {metrics.map((metric) => (
          <Card key={metric.key ?? metric.label} className="border-foreground/[0.08] bg-card">
            <CardContent className="p-5"><p className="text-sm text-muted-foreground">{metric.label}</p><p className="mt-3 text-2xl font-semibold">{metric.value}</p>{metric.change && <p className="mt-1 text-xs text-muted-foreground">{metric.change}</p>}</CardContent>
          </Card>
        ))}
        {!metrics.length && <p className="col-span-full rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">No hay métricas disponibles.</p>}
      </section>

      <section id="barberos" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="font-heading text-2xl font-medium">Barberos</h2><p className="mt-1 text-sm text-muted-foreground">Administra perfiles y descripciones de Nosotros.</p></div><Badge variant="outline">{barbers.length} perfiles</Badge></div>
        {barbers.length ? <div className="grid gap-3 md:grid-cols-2">
          {barbers.map((barber) => (
            <Card key={barber.id} className="border-foreground/[0.08] bg-card">
              <CardContent className="flex items-start gap-4 p-5">
                {barber.profilePhotoUrl ? <img src={barber.profilePhotoUrl} alt="" className="size-12 rounded-full object-cover" /> : <span className="grid size-12 shrink-0 place-items-center rounded-full bg-muted text-primary"><UsersRound size={18} /></span>}
                <div className="min-w-0 flex-1"><h3 className="font-medium">{barber.name}</h3><p className="mt-1 text-xs text-muted-foreground">{barber.email} · {barber.experienceYears ?? "Sin indicar"} años</p><p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{barber.description || "Sin descripción."}</p><p className="mt-2 text-xs text-muted-foreground">Servicios: {(barber.services ?? []).map((service) => service.name).join(", ") || "Sin servicios"}</p></div>
                <div className="flex gap-1"><Button variant="ghost" size="icon-sm" aria-label={`Editar ${barber.name}`} onClick={() => editBarber(barber)}><Pencil size={15} /></Button><Button variant="ghost" size="icon-sm" aria-label={`Eliminar ${barber.name}`} onClick={() => removeBarber(barber.id)}><Trash2 size={15} /></Button></div>
              </CardContent>
            </Card>
          ))}
        </div> : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">No hay perfiles de barberos.</p>}
      </section>

      <section id="servicios" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="font-heading text-2xl font-medium">Servicios</h2><p className="mt-1 text-sm text-muted-foreground">Catálogo y precios de la barbería.</p></div><Button variant="outline" size="sm" onClick={() => editService(null)} className="gap-1.5"><Plus size={14} /> Agregar</Button></div>
        {services.length ? <div className="grid gap-3 md:grid-cols-3">
          {services.map((service) => <Card key={service.id} className="border-foreground/[0.08] bg-card"><CardContent className="p-5"><div className="flex items-start justify-between"><Scissors size={17} className="text-primary" /><div className="flex gap-1"><Button variant="ghost" size="icon-sm" aria-label={`Editar ${service.name}`} onClick={() => editService(service)}><Pencil size={14} /></Button><Button variant="ghost" size="icon-sm" aria-label={`Eliminar ${service.name}`} onClick={() => removeService(service.id)}><Trash2 size={14} /></Button></div></div><h3 className="mt-4 font-medium">{service.name}</h3><p className="mt-1 text-sm text-muted-foreground">{service.description}</p><p className="mt-4 text-sm font-semibold">{formatCLP(service.price)} · {service.duration} min</p></CardContent></Card>)}
        </div> : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">No hay servicios en el catálogo.</p>}
      </section>

      <section id="reservas" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="font-heading text-2xl font-medium">Todas las reservas</h2><p className="mt-1 text-sm text-muted-foreground">Vista administrativa de la actividad de la barbería.</p></div><Badge variant="outline"><CalendarDays size={13} className="mr-1" />{appointments.length}</Badge></div>
        {appointments.length ? <Card className="overflow-x-auto border-foreground/[0.08] bg-card"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b border-foreground/[0.07] text-xs text-muted-foreground"><tr>{["Cliente", "Servicio", "Barbero", "Fecha", "Hora", "Estado"].map((heading) => <th key={heading} className="px-5 py-3 font-medium">{heading}</th>)}</tr></thead><tbody className="divide-y divide-foreground/[0.05]">{appointments.map((appointment) => <tr key={appointment.id}><td className="px-5 py-3.5 font-medium">{appointment.client?.name ?? appointment.clientName}</td><td className="px-5 py-3.5 text-muted-foreground">{appointment.service?.name ?? appointment.serviceName}</td><td className="px-5 py-3.5 text-muted-foreground">{appointment.barber?.name ?? appointment.barberName}</td><td className="px-5 py-3.5">{formatDate(appointment.date)}</td><td className="px-5 py-3.5 tabular-nums">{appointment.time}</td><td className="px-5 py-3.5"><Badge>{appointment.status}</Badge></td></tr>)}</tbody></table></Card> : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">No hay reservas registradas.</p>}
      </section>

      <AdminBlogSection />

      <Dialog open={barberEditor !== null} onOpenChange={(open) => { if (!open && !saving) setBarberEditor(null) }}>
        <DialogContent><DialogHeader><DialogTitle>{barberEditor === "new" ? "Crear perfil de barbero" : "Editar perfil de barbero"}</DialogTitle><DialogDescription>El servidor debe validar el rol administrador y preservar el historial asociado al perfil.</DialogDescription></DialogHeader>
          <form id="barber-form" onSubmit={saveBarber} className="max-h-[65vh] space-y-4 overflow-y-auto px-1">
            <div className="space-y-2"><Label htmlFor="barber-name">Nombre</Label><Input id="barber-name" value={barberForm.name} onChange={(event) => setBarberForm({ ...barberForm, name: event.target.value })} required /></div>
            <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="barber-email">Correo de acceso</Label><Input id="barber-email" type="email" value={barberForm.email} onChange={(event) => setBarberForm({ ...barberForm, email: event.target.value })} required /></div><div className="space-y-2"><Label htmlFor="barber-phone">Teléfono</Label><Input id="barber-phone" value={barberForm.phone} onChange={(event) => setBarberForm({ ...barberForm, phone: event.target.value })} /></div></div>
            <div className="space-y-2"><Label htmlFor="barber-years">Años de experiencia</Label><Input id="barber-years" type="number" min="0" max="80" value={barberForm.experienceYears} onChange={(event) => setBarberForm({ ...barberForm, experienceYears: event.target.value })} required /></div>
            <div className="space-y-2"><Label htmlFor="barber-bio">Descripción de Nosotros</Label><textarea id="barber-bio" value={barberForm.description} onChange={(event) => setBarberForm({ ...barberForm, description: event.target.value })} rows={4} maxLength={1200} className="w-full rounded-xl border border-input bg-card px-3.5 py-3 text-sm" /></div>
            <div className="space-y-2"><Label htmlFor="barber-services">Servicios (separados por coma)</Label><Input id="barber-services" value={barberForm.services} onChange={(event) => setBarberForm({ ...barberForm, services: event.target.value })} /></div>
          </form>
          <DialogFooter><Button variant="outline" disabled={saving} onClick={() => setBarberEditor(null)}>Cancelar</Button><Button type="submit" form="barber-form" disabled={saving}>{saving ? "Guardando…" : "Guardar perfil"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={serviceEditor !== null} onOpenChange={(open) => { if (!open && !saving) setServiceEditor(null) }}>
        <DialogContent><DialogHeader><DialogTitle>{serviceEditor === "new" ? "Agregar servicio" : "Editar servicio"}</DialogTitle></DialogHeader>
          <form id="service-form" onSubmit={saveService} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="service-name">Nombre</Label><Input id="service-name" value={serviceForm.name} onChange={(event) => setServiceForm({ ...serviceForm, name: event.target.value })} required /></div>
            <div className="space-y-2"><Label htmlFor="service-description">Descripción</Label><Input id="service-description" value={serviceForm.description} onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="service-duration">Duración (min)</Label><Input id="service-duration" type="number" min="1" value={serviceForm.duration} onChange={(event) => setServiceForm({ ...serviceForm, duration: event.target.value })} required /></div><div className="space-y-2"><Label htmlFor="service-price">Precio (CLP)</Label><Input id="service-price" type="number" min="0" value={serviceForm.price} onChange={(event) => setServiceForm({ ...serviceForm, price: event.target.value })} required /></div></div>
          </form>
          <DialogFooter><Button variant="outline" disabled={saving} onClick={() => setServiceEditor(null)}>Cancelar</Button><Button type="submit" form="service-form" disabled={saving}>{saving ? "Guardando…" : "Guardar servicio"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
