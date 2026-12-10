import { useEffect, useState } from "react"
import { CalendarDays, Check, Clock3, Scissors, UserX } from "lucide-react"
import { getApiErrorMessage } from "@/api/axiosClient"
import { getBarberAgenda, updateBarberAppointment } from "@/api/barbershopApi"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatDate, todayAsISODate } from "@/lib/formatters"

export function BarberAgenda() {
  const [date, setDate] = useState(todayAsISODate)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getBarberAgenda(date)
      .then((items) => {
        if (active) setAppointments(items)
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "No se pudo cargar la agenda."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [date])

  async function setStatus(id, status) {
    setUpdating(id)
    setError("")
    try {
      const updated = await updateBarberAppointment(id, status)
      setAppointments((items) => items.map((item) => item.id === id ? updated : item))
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo actualizar la reserva."))
    } finally {
      setUpdating(null)
    }
  }

  const pendingCount = appointments.filter((item) => item.status === "CONFIRMADA").length

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-6xl px-5 py-12 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-xs font-medium text-primary">Vista de barbero</p><h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Tu agenda</h1><p className="mt-2 text-sm text-muted-foreground">Reservas asignadas a tu perfil.</p></div>
        <div className="space-y-2 sm:w-56"><Label htmlFor="agenda-date" className="text-xs text-muted-foreground">Día de trabajo</Label><Input id="agenda-date" type="date" value={date} onChange={(event) => { setDate(event.target.value); setLoading(true); setError("") }} className="bg-card" /></div>
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-foreground/[0.07] bg-card/70 px-5 py-4">
        <div className="flex items-center gap-3"><CalendarDays size={19} className="text-primary" /><p className="font-medium capitalize">{formatDate(date)}</p></div>
        <Badge variant="outline">{pendingCount} pendientes</Badge>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">Cargando agenda…</p> : appointments.length ? (
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <Card key={appointment.id} className="border-foreground/[0.08] bg-card">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex w-20 shrink-0 items-center gap-2 font-semibold tabular-nums"><Clock3 size={15} className="text-primary" />{appointment.time}</div>
                <div className="hidden h-11 w-px bg-foreground/10 sm:block" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-medium">{appointment.client?.name ?? appointment.clientName}</p><Badge variant={appointment.status === "CONFIRMADA" ? "default" : appointment.status === "COMPLETADA" ? "secondary" : "destructive"}>{appointment.status}</Badge></div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Scissors size={13} />{appointment.service?.name ?? appointment.serviceName}</p>
                </div>
                {appointment.status === "CONFIRMADA" && <div className="flex flex-wrap gap-2"><Button size="sm" disabled={updating === appointment.id} onClick={() => setStatus(appointment.id, "COMPLETADA")} className="gap-1.5"><Check size={14} />Atendida</Button><Button size="sm" variant="outline" disabled={updating === appointment.id} onClick={() => setStatus(appointment.id, "NO_ASISTIO")} className="gap-1.5"><UserX size={14} />No asistió</Button></div>}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : <Card className="border-dashed border-foreground/10 bg-transparent"><CardContent className="py-14 text-center"><CalendarDays className="mx-auto mb-3 text-muted-foreground" size={25} /><p className="font-medium">No hay reservas para este día</p></CardContent></Card>}
    </main>
  )
}
