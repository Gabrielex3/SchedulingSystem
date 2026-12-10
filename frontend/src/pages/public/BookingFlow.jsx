import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { Check, Clock3 } from "lucide-react"
import { createAppointment } from "@/api/appointmentApi"
import { getApiErrorMessage } from "@/api/axiosClient"
import { useAuth } from "@/context/useAuth"
import { barbers, dateOffset, formatCLP, formatDate, services, timeSlots } from "@/data/mockData"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const steps = ["Servicio", "Barbero y hora", "Pago"]
const days = Array.from({ length: 7 }, (_, index) => dateOffset(index))
const dayLabel = (date, options) => formatDate(date, options).replace(".", "")
const pick = "has-[:checked]:bg-foreground has-[:checked]:text-background has-[:checked]:border-foreground has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50"

function Section({ title, hint, children }) {
  return (
    <section className="border-t border-border pt-6">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="font-heading text-xl font-medium tracking-tight">{title}</h2>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </section>
  )
}

export function BookingFlow() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const bookingDraft = location.state?.bookingDraft ?? {}
  const { user } = useAuth()
  const serviceId = searchParams.get("servicio")
  const service = services.find((item) => item.id === serviceId) ?? services[0]
  const [barberId, setBarberId] = useState(bookingDraft.barberId ?? barbers[0].id)
  const [date, setDate] = useState(bookingDraft.date ?? days[1])
  const [time, setTime] = useState(bookingDraft.time ?? "")
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const [booked, setBooked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState("")
  const barber = barbers.find((item) => item.id === barberId) ?? barbers[0]
  const completedSteps = 1 + (time ? 1 : 0) + (booked ? 1 : 0)

  function reset() {
    setBooked(false)
    setTime("")
    setBookingError("")
  }

  async function submitAppointment() {
    setSubmitting(true)
    setBookingError("")

    try {
      const result = await createAppointment({ serviceId: service.id, barberId, date, time })
      if (result?.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
        return
      }

      if (result?.appointment?.status !== "CONFIRMADA") {
        throw new Error("El servidor no confirmó la cita ni devolvió un enlace de pago.")
      }

      setBooked(true)
      setConfirmationOpen(false)
    } catch (error) {
      setBookingError(getApiErrorMessage(error, "No se pudo crear la reserva."))
    } finally {
      setSubmitting(false)
    }
  }

  const loginState = {
    from: { pathname: location.pathname, search: location.search },
    bookingDraft: { serviceId: service.id, barberId, date, time },
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <ol className="mb-12 max-w-xl" aria-label="Progreso de la reserva">
        <li aria-hidden="true" className="mb-3 h-1.5 overflow-hidden rounded-full bg-border">
          <div
            key={completedSteps}
            className="pole pole-moving h-full rounded-full transition-[width] duration-500"
            style={{ width: `${(completedSteps / steps.length) * 100}%` }}
          />
        </li>
        <li className="flex justify-between text-xs">
          {steps.map((step, index) => (
            <span key={step} className={`flex items-center gap-1.5 ${index < completedSteps ? "font-medium text-foreground" : "text-muted-foreground"}`}>
              {index < completedSteps ? <Check size={13} /> : <span className="tabular-nums">{index + 1}</span>}
              {step}
            </span>
          ))}
        </li>
      </ol>

      <h1 className="max-w-3xl font-heading text-5xl font-semibold leading-[1.02] tracking-tighter sm:text-7xl">Reserva tu hora</h1>
      <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
        Elige servicio, barbero y horario. Pagas al confirmar y tu hora queda asegurada.
      </p>

      <div className="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-10">
          <Section title="Servicio">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-border bg-card p-5">
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-xl font-medium tracking-tight">{service.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{service.description}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  <span className="font-medium tabular-nums text-foreground">{formatCLP(service.price)}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{service.duration} min</span>
                </p>
              </div>
              <Link to="/servicios" className="shrink-0 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                Cambiar
              </Link>
            </div>
          </Section>

          <Section title="Barbero">
            <div role="radiogroup" aria-label="Barbero" className="flex flex-wrap gap-2">
              {barbers.map((item) => (
                <label key={item.id} className={`flex cursor-pointer items-center gap-3 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-5 transition-colors hover:border-foreground/40 ${pick}`}>
                  <input
                    type="radio"
                    name="barber"
                    className="sr-only"
                    checked={barberId === item.id}
                    onChange={() => setBarberId(item.id)}
                  />
                  <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">{item.initials}</span>
                  <span className="text-sm font-medium leading-tight">
                    {item.name}
                    <span className="block text-xs font-normal opacity-60">{item.title}</span>
                  </span>
                </label>
              ))}
            </div>
          </Section>

          <Section title="Fecha y hora" hint={dayLabel(date)}>
            <div role="radiogroup" aria-label="Fecha" className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
              {days.map((day) => (
                <label key={day} className={`flex w-16 shrink-0 cursor-pointer flex-col items-center rounded-2xl border border-border bg-card py-3 transition-colors hover:border-foreground/40 ${pick}`}>
                  <input
                    type="radio"
                    name="date"
                    className="sr-only"
                    checked={date === day}
                    onChange={() => {
                      setDate(day)
                      setTime("")
                    }}
                  />
                  <span className="text-xs capitalize opacity-70">{dayLabel(day, { weekday: "short" })}</span>
                  <span className="font-heading text-2xl font-medium tabular-nums">{Number(day.slice(8))}</span>
                </label>
              ))}
            </div>
            <div role="radiogroup" aria-label="Horario" className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {timeSlots.map((slot, index) => {
                const unavailable = index === 2 || index === 8
                return (
                  <label
                    key={slot}
                    className={`rounded-xl border border-border bg-card py-2.5 text-center text-sm tabular-nums transition-colors ${
                      unavailable
                        ? "cursor-not-allowed text-muted-foreground line-through opacity-50"
                        : `cursor-pointer hover:border-foreground/40 ${pick}`
                    }`}
                  >
                    <input
                      type="radio"
                      name="time"
                      className="sr-only"
                      disabled={unavailable}
                      checked={time === slot}
                      onChange={() => setTime(slot)}
                    />
                    {slot}
                  </label>
                )
              })}
            </div>
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="font-heading text-xl font-medium tracking-tight">Tu reserva</h2>
            <dl className="mt-5 space-y-3 text-sm">
              {[
                ["Servicio", service.name],
                ["Barbero", barber.name],
                ["Fecha", time ? `${dayLabel(date, { weekday: "short", day: "numeric", month: "short" })}, ${time}` : "Falta elegir hora"],
                ["Duración", `${service.duration} min`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className={`text-right font-medium ${!time && label === "Fecha" ? "text-muted-foreground" : ""}`}>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex items-end justify-between border-t border-dashed border-input pt-5">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-heading text-3xl font-semibold tracking-tight tabular-nums">{formatCLP(service.price)}</span>
            </div>
            {booked ? (
              <div className="mt-6 space-y-3 text-center">
                <p className="flex items-center justify-center gap-2 text-sm font-medium"><Check size={16} /> Hora reservada</p>
                <p className="text-xs leading-5 text-muted-foreground">
                  El servidor enviará la confirmación a {user?.email} y al correo asociado a {barber.name}.
                </p>
                <Link to="/mis-citas" className="block"><Button className="h-11 w-full">Ver mis citas</Button></Link>
                <Button variant="ghost" className="w-full" onClick={reset}>Hacer otra reserva</Button>
              </div>
            ) : user?.role === "cliente" ? (
              <Button className="mt-6 h-12 w-full" disabled={!time || submitting} onClick={() => setConfirmationOpen(true)}>
                Continuar al pago
              </Button>
            ) : user ? (
              <p className="mt-6 text-sm text-muted-foreground">Solo una cuenta de cliente puede agendar una hora.</p>
            ) : (
              <Link to="/login" state={loginState} className="mt-6 block">
                <Button className="h-12 w-full" disabled={!time}>Inicia sesión para continuar</Button>
              </Link>
            )}
            {bookingError && <p role="alert" className="mt-3 text-sm text-destructive">{bookingError}</p>}
            {user?.role === "cliente" && !booked && (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                La confirmación se enviará a {user.email} y al correo asociado al barbero seleccionado.
              </p>
            )}
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Pago seguro con Webpay o Mercado Pago. Reembolso del 100% si cancelas con 3 horas o más; 50% si es con menos anticipación.
            </p>
          </div>
        </aside>
      </div>

      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Antes de pagar: política de reembolso</DialogTitle>
            <DialogDescription>
              Revisa cuánto se reembolsaría si solicitas cancelar esta cita.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border bg-background p-4 text-sm">
            <div className="flex justify-between gap-4">
              <span>{service.name} con {barber.name}</span>
              <span className="tabular-nums">{formatCLP(service.price)}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{dayLabel(date)}, {time}</p>
          </div>
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex gap-3">
              <Clock3 size={16} className="mt-0.5 shrink-0 text-primary" />
              <p className="text-sm leading-5">
                <span className="font-medium">Con 3 horas o más de anticipación:</span>{" "}
                reembolso del 100% del total pagado ({formatCLP(service.price)}).
              </p>
            </div>
            <div className="flex gap-3">
              <Clock3 size={16} className="mt-0.5 shrink-0 text-destructive" />
              <p className="text-sm leading-5">
                <span className="font-medium">Con menos de 3 horas:</span>{" "}
                reembolso del 50% del total pagado ({formatCLP(service.price / 2)}).
              </p>
            </div>
            <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
              El servidor calculará el monto definitivo usando la hora de la solicitud y la cita.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmationOpen(false)}>Volver</Button>
            <Button onClick={submitAppointment} disabled={submitting}>
              {submitting ? "Creando reserva..." : "Aceptar y continuar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
