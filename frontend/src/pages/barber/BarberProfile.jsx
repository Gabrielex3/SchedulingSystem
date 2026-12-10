import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getApiErrorMessage } from "@/api/axiosClient"
import { getMyBarberHistory, getMyBarberProfile, updateMyBarberProfile, uploadBarberPortfolioPhoto } from "@/api/barbershopApi"
import { formatCLP, formatDate } from "@/lib/formatters"

export function BarberProfile() {
  const [profile, setProfile] = useState(null)
  const [history, setHistory] = useState(null)
  const [form, setForm] = useState({ description: "", experienceYears: "", services: "" })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true
    Promise.all([getMyBarberProfile(), getMyBarberHistory()])
      .then(([barber, barberHistory]) => {
        if (!active) return
        setProfile(barber)
        setHistory(barberHistory)
        setForm({
          description: barber.description ?? "",
          experienceYears: String(barber.experienceYears ?? ""),
          services: (barber.services ?? []).map((service) => service.name).join(", "),
        })
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "No se pudo cargar el perfil de barbero."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setNotice("")
    try {
      const barber = await updateMyBarberProfile({
        description: form.description.trim(),
        experienceYears: Number(form.experienceYears),
        services: form.services.split(",").map((name) => name.trim()).filter(Boolean),
      })
      setProfile(barber)
      setNotice("Tu perfil y tu descripción de Nosotros fueron actualizados.")
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo guardar el perfil."))
    } finally {
      setSaving(false)
    }
  }

  async function addPortfolioPhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError("")
    try {
      const photo = await uploadBarberPortfolioPhoto(file)
      setProfile((current) => ({ ...current, portfolioPhotos: [...(current.portfolioPhotos ?? []), photo] }))
      setNotice("Foto agregada al portafolio.")
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo subir la foto."))
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  if (loading) return <main className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground">Cargando perfil…</main>

  const arrays = {
    servedClients: history?.servedClients ?? [],
    canceledAppointments: history?.canceledAppointments ?? [],
    payments: history?.payments ?? [],
    poorlyRatedClients: history?.poorlyRatedClients ?? [],
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-6xl px-5 py-12 sm:px-8">
      <p className="text-xs font-medium text-primary">Tu espacio de trabajo</p>
      <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Perfil y actividad</h1>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-4 text-sm text-emerald-700">{notice}</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card className="border-foreground/[0.08] bg-card">
          <CardHeader><CardTitle>Mi perfil público</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="barber-description">Descripción para Nosotros</Label><textarea id="barber-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={1200} rows={5} className="w-full resize-y rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" /></div>
              <div className="space-y-2"><Label htmlFor="experience-years">Años de experiencia</Label><Input id="experience-years" type="number" min="0" max="80" step="1" value={form.experienceYears} onChange={(event) => setForm({ ...form, experienceYears: event.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="barber-services">Servicios que ofrezco</Label><Input id="barber-services" value={form.services} onChange={(event) => setForm({ ...form, services: event.target.value })} placeholder="Corte, barba…" /><p className="text-xs text-muted-foreground">Separa los servicios con coma. El administrador puede gestionarlos.</p></div>
              <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar perfil"}</Button>
            </form>
            <div className="mt-7 border-t border-border pt-5">
              <Label htmlFor="portfolio-photo">Fotos de trabajos realizados</Label>
              <Input id="portfolio-photo" type="file" accept="image/*" className="mt-2" disabled={uploading} onChange={addPortfolioPhoto} />
              {uploading && <p className="mt-2 text-xs text-muted-foreground">Subiendo imagen…</p>}
              <div className="mt-4 grid grid-cols-3 gap-2">
                {(profile?.portfolioPhotos ?? []).map((photo) => <img key={photo.id ?? photo.url} src={photo.url} alt={photo.altText || "Trabajo realizado"} className="aspect-square rounded-lg object-cover" />)}
              </div>
              {!profile?.portfolioPhotos?.length && <p className="mt-2 text-xs text-muted-foreground">Aún no has agregado fotos.</p>}
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 font-heading text-2xl font-medium">Contabilidad del mes</h2>
            <Card className="border-foreground/[0.08] bg-card">
              <CardContent className="grid gap-4 p-5 sm:grid-cols-3">
                <Summary label="Ingresos" value={formatCLP(history?.monthlyAccounting?.grossAmount ?? 0)} />
                <Summary label="Pagos recibidos" value={String(history?.monthlyAccounting?.paymentCount ?? 0)} />
                <Summary label="Cancelaciones" value={String(history?.monthlyAccounting?.canceledCount ?? 0)} />
              </CardContent>
            </Card>
          </section>
          <ListCard title="Historial de pagos" empty="No hay pagos registrados." items={arrays.payments} render={(payment) => (
            <div key={payment.id} className="flex justify-between gap-3 text-sm"><span>{formatDate(payment.paidAt.slice(0, 10))} · {payment.clientName}</span><span className="font-medium">{formatCLP(payment.amount)}</span></div>
          )} />
          <ListCard title="Clientes con cancelaciones frecuentes" empty="No hay clientes marcados." items={arrays.poorlyRatedClients} render={(client) => (
            <div key={client.clientId} className="flex items-center justify-between gap-3 text-sm"><span>{client.name}</span><Badge variant="destructive">{client.canceledCount} cancelaciones</Badge></div>
          )} />
          <ListCard title="Clientes atendidos" empty="No hay atenciones en el historial." items={arrays.servedClients} render={(visit) => (
            <div key={visit.appointmentId} className="flex justify-between gap-3 text-sm"><span>{visit.clientName} · {visit.serviceName}</span><span className="text-muted-foreground">{formatDate(visit.date)}</span></div>
          )} />
          <ListCard title="Horas canceladas" empty="No hay horas canceladas." items={arrays.canceledAppointments} render={(item) => (
            <div key={item.id} className="flex justify-between gap-3 text-sm"><span>{item.clientName} · {item.serviceName}</span><span className="text-muted-foreground">{formatDate(item.date)} · {item.time}</span></div>
          )} />
        </div>
      </div>
    </main>
  )
}

function Summary({ label, value }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>
}

function ListCard({ title, empty, items, render }) {
  return (
    <Card className="border-foreground/[0.08] bg-card">
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {items.length ? items.map(render) : <p className="text-sm text-muted-foreground">{empty}</p>}
      </CardContent>
    </Card>
  )
}
