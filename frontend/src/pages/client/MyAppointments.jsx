import { useState } from "react"
import { CalendarDays, Clock3, MapPin, Scissors, X } from "lucide-react"
import { Link } from "react-router-dom"
import { dateOffset, formatCLP, formatDate } from "@/data/mockData"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const initialAppointments = [
  { id: "cn-2401", service: "Corte + barba", barber: "Matías Rojas", date: dateOffset(2), time: "16:15", duration: 75, price: 20000, status: "CONFIRMADA" },
  { id: "cn-2392", service: "Corte clásico", barber: "Diego Fuentes", date: dateOffset(-12), time: "11:30", duration: 45, price: 12000, status: "COMPLETADA" },
]

export function MyAppointments() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [selectedId, setSelectedId] = useState(null)
  const selected = appointments.find((appointment) => appointment.id === selectedId)
  const confirmedCount = appointments.filter((item) => item.status === "CONFIRMADA").length

  function cancelAppointment() {
    setAppointments((items) => items.map((item) => (
      item.id === selectedId ? { ...item, status: "CANCELADA" } : item
    )))
    setSelectedId(null)
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-5xl px-5 py-12 sm:px-8">
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-primary">Tu espacio</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">Mis citas</h1>
          <p className="mt-2 text-sm text-muted-foreground">Hola, Alex. Aquí tienes tus visitas a Casa Norte.</p>
        </div>
        <Link to="/reservar">
          <Button className="gap-2"><Scissors size={15} /> Reservar otra hora</Button>
        </Link>
      </div>

      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays size={16} className="text-primary" />
        {confirmedCount} {confirmedCount === 1 ? "cita confirmada" : "citas confirmadas"}
      </div>

      <div className="space-y-3">
        {appointments.map((appointment) => {
          const canceled = appointment.status === "CANCELADA"
          const upcoming = appointment.status === "CONFIRMADA"
          return (
            <Card key={appointment.id} className="interactive-card border-foreground/[0.08] bg-card">
              <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
                <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${upcoming ? "bg-primary/10 text-primary" : "bg-foreground/[0.06] text-muted-foreground"}`}>
                  <Scissors size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium">{appointment.service}</h2>
                    <Badge variant={upcoming ? "default" : canceled ? "destructive" : "secondary"}>{appointment.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">con {appointment.barber}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><CalendarDays size={13} />{formatDate(appointment.date)}</span>
                    <span className="flex items-center gap-1.5"><Clock3 size={13} />{appointment.time} · {appointment.duration} min</span>
                    <span className="flex items-center gap-1.5"><MapPin size={13} />Providencia, Santiago</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="font-semibold">{formatCLP(appointment.price)}</span>
                  {upcoming && (
                    <Button size="sm" variant="outline" className="gap-1.5 text-muted-foreground hover:text-destructive" onClick={() => setSelectedId(appointment.id)}>
                      <X size={14} /> Cancelar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Cancelar esta cita?</DialogTitle>
            <DialogDescription>
              {selected ? `${selected.service} · ${formatDate(selected.date)} a las ${selected.time}. Esta acción no se puede deshacer.` : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedId(null)}>Mantener cita</Button>
            <Button variant="destructive" onClick={cancelAppointment}>Sí, cancelar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
