import { useMemo, useState } from "react"
import { CalendarDays, Check, Clock3, Scissors, UserRound, UserX } from "lucide-react"
import { dateOffset, formatDate, getInitialAppointments } from "@/data/mockData"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function BarberAgenda() {
  const [date, setDate] = useState(dateOffset(0))
  const [appointments, setAppointments] = useState(getInitialAppointments)
  const todayAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.date === date).sort((a, b) => a.time.localeCompare(b.time)),
    [appointments, date],
  )

  function markAppointment(id, status) {
    setAppointments((items) => items.map((item) => item.id === id ? { ...item, status } : item))
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-6xl px-5 py-12 sm:px-8">
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-primary">Vista de barbero</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">Tu agenda</h1>
          <p className="mt-2 text-sm text-muted-foreground">Gestiona las citas confirmadas de tu jornada.</p>
        </div>
        <div className="w-full space-y-2 sm:w-56">
          <Label htmlFor="agenda-date" className="text-xs text-muted-foreground">Día de trabajo</Label>
          <Input id="agenda-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-10 bg-card" />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-foreground/[0.07] bg-card/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary"><CalendarDays size={18} /></span>
          <div>
            <p className="font-medium capitalize">{formatDate(date)}</p>
            <p className="text-xs text-muted-foreground">Casa Norte · Providencia</p>
          </div>
        </div>
        <Badge variant="outline">{todayAppointments.filter((item) => item.status === "CONFIRMADA").length} citas pendientes</Badge>
      </div>

      <div className="space-y-3">
        {todayAppointments.length === 0 && (
          <Card className="border-dashed border-foreground/10 bg-transparent">
            <CardContent className="py-14 text-center">
              <CalendarDays className="mx-auto mb-3 text-muted-foreground" size={25} />
              <p className="font-medium">No hay citas para este día</p>
              <p className="mt-1 text-sm text-muted-foreground">Prueba con otra fecha de tu agenda.</p>
            </CardContent>
          </Card>
        )}
        {todayAppointments.map((appointment) => (
          <Card key={appointment.id} className="interactive-card border-foreground/[0.08] bg-card">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex w-20 shrink-0 items-center gap-2 font-semibold tabular-nums">
                <Clock3 size={15} className="text-primary" />{appointment.time}
              </div>
              <div className="hidden h-11 w-px bg-foreground/10 sm:block" />
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-muted-foreground"><UserRound size={17} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{appointment.client}</p>
                  <Badge variant={appointment.status === "CONFIRMADA" ? "default" : appointment.status === "COMPLETADA" ? "secondary" : "destructive"}>
                    {appointment.status}
                  </Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Scissors size={13} />{appointment.service}</p>
              </div>
              {appointment.status === "CONFIRMADA" && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => markAppointment(appointment.id, "COMPLETADA")} className="gap-1.5"><Check size={14} />Completada</Button>
                  <Button size="sm" variant="outline" onClick={() => markAppointment(appointment.id, "NO_ASISTIO")} className="gap-1.5"><UserX size={14} />No asistió</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}
