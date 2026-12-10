import { useEffect, useState } from "react"
import { CalendarDays, Clock3, MapPin, Scissors, X } from "lucide-react"
import { Link } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { cancelAppointment, getMyAppointments } from "@/api/barbershopApi"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { formatCLP, formatDate } from "@/lib/formatters"

export function MyAppointments() {
  const [appointments, setAppointments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [canceling, setCanceling] = useState(false)
  const [error, setError] = useState("")
  const selected = appointments.find((appointment) => appointment.id === selectedId)
  const confirmedCount = appointments.filter((item) => item.status === "CONFIRMADA").length

  useEffect(() => {
    let active = true
    getMyAppointments()
      .then((items) => { if (active) setAppointments(items) })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError, "No se pudieron cargar tus reservas.")) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function confirmCancellation() {
    if (!selectedId) return
    setCanceling(true)
    setError("")
    try {
      const updated = await cancelAppointment(selectedId)
      setAppointments((items) => items.map((item) => item.id === selectedId ? updated : item))
      setSelectedId(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo cancelar la reserva."))
    } finally {
      setCanceling(false)
    }
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-5xl px-5 py-12 sm:px-8">
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-xs font-medium text-primary">Tu espacio</p><h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Mis citas</h1><p className="mt-2 text-sm text-muted-foreground">Tus reservas e historial personal.</p></div>
        <Link to="/reservar"><Button className="gap-2"><Scissors size={15} /> Reservar otra hora</Button></Link>
      </div>
      <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays size={16} className="text-primary" />{confirmedCount} {confirmedCount === 1 ? "cita confirmada" : "citas confirmadas"}</div>
      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      {loading ? <p className="text-sm text-muted-foreground">Cargando tus reservas…</p> : appointments.length ? (
        <div className="space-y-3">
          {appointments.map((appointment) => {
            const upcoming = appointment.status === "CONFIRMADA"
            const canceled = appointment.status === "CANCELADA"
            return (
              <Card key={appointment.id} className="border-foreground/[0.08] bg-card">
                <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
                  <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${upcoming ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}><Scissors size={20} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-medium">{appointment.service?.name ?? appointment.serviceName}</h2><Badge variant={upcoming ? "default" : canceled ? "destructive" : "secondary"}>{appointment.status}</Badge></div>
                    <p className="mt-1 text-sm text-muted-foreground">con {appointment.barber?.name ?? appointment.barberName}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><CalendarDays size={13} />{formatDate(appointment.date)}</span><span className="flex items-center gap-1.5"><Clock3 size={13} />{appointment.time} · {appointment.duration} min</span>{appointment.location && <span className="flex items-center gap-1.5"><MapPin size={13} />{appointment.location}</span>}</div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end"><span className="font-semibold">{formatCLP(appointment.price)}</span>{upcoming && <Button size="sm" variant="outline" className="gap-1.5 text-muted-foreground hover:text-destructive" onClick={() => setSelectedId(appointment.id)}><X size={14} /> Cancelar</Button>}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Todavía no tienes reservas.</p>}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open && !canceling) setSelectedId(null) }}>
        <DialogContent><DialogHeader><DialogTitle>¿Cancelar esta cita?</DialogTitle><DialogDescription>{selected ? `${selected.service?.name ?? selected.serviceName} · ${formatDate(selected.date)} a las ${selected.time}.` : ""}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" disabled={canceling} onClick={() => setSelectedId(null)}>Mantener cita</Button><Button variant="destructive" disabled={canceling} onClick={confirmCancellation}>{canceling ? "Cancelando…" : "Sí, cancelar"}</Button></DialogFooter></DialogContent>
      </Dialog>
    </main>
  )
}
