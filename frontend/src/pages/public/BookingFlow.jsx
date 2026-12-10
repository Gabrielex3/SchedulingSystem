import { useEffect, useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { Check, Clock3 } from "lucide-react"
import { createAppointment } from "@/api/appointmentApi"
import { getApiErrorMessage } from "@/api/axiosClient"
import { getAppointmentAvailability, getBarbers, getServices } from "@/api/barbershopApi"
import { useAuth } from "@/context/useAuth"
import { formatCLP, formatDate } from "@/lib/formatters"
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
const days = Array.from({ length: 7 }, (_, index) => {
  const date = new Date()
  date.setDate(date.getDate() + index)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
})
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
  const [services, setServices] = useState([])
  const [barbers, setBarbers] = useState([])
  const [slots, setSlots] = useState([])
  const [selectedServiceId, setSelectedServiceId] = useState(bookingDraft.serviceId ?? searchParams.get("servicio") ?? "")
  const [barberId, setBarberId] = useState(bookingDraft.barberId ?? "")
  const [date, setDate] = useState(bookingDraft.date ?? days[1])
  const [time, setTime] = useState(bookingDraft.time ?? "")
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const [booked, setBooked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState("")
  const [guestName, setGuestName] = useState("")
  const [guestEmail, setGuestEmail] = useState("")
  const [trackingCode, setTrackingCode] = useState("")
  const [optionsError, setOptionsError] = useState("")
  const service = services.find((item) => item.id === selectedServiceId)
  const barber = barbers.find((item) => item.id === barberId)
  const completedSteps = 1 + (time ? 1 : 0) + (booked ? 1 : 0)

  useEffect(() => {
    let active = true
    Promise.all([getServices(), getBarbers()])
      .then(([serviceItems, barberItems]) => {
        if (!active) return
        setServices(serviceItems)
        setBarbers(barberItems)
        setSelectedServiceId((current) => serviceItems.some((item) => item.id === current) ? current : (serviceItems[0]?.id ?? ""))
        setBarberId((current) => barberItems.some((item) => item.id === current) ? current : (barberItems[0]?.id ?? ""))
        setLoadingSlots(Boolean(serviceItems.length && barberItems.length))
      })
      .catch((error) => { if (active) setOptionsError(getApiErrorMessage(error, "No se pudieron cargar los servicios y barberos.")) })
      .finally(() => { if (active) setLoadingOptions(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!service || !barber) return undefined
    let active = true
    getAppointmentAvailability({ serviceId: service.id, barberId: barber.id, date })
      .then((availableSlots) => {
        if (!active) return
        setSlots(availableSlots)
        setTime((current) => availableSlots.includes(current) ? current : "")
      })
      .catch((error) => { if (active) setBookingError(getApiErrorMessage(error, "No se pudieron cargar los horarios disponibles.")) })
      .finally(() => { if (active) setLoadingSlots(false) })
    return () => { active = false }
  }, [service, barber, date])

  function reset() {
    setBooked(false)
    setTime("")
    setBookingError("")
  }

  async function submitAppointment() {
    if (!service || !barber || !time) return
    setSubmitting(true)
    setBookingError("")

    try {
      if (!user && (!guestName.trim() || !guestEmail.trim())) throw new Error("Ingresa tu nombre y correo para recibir el comprobante.")
      const result = await createAppointment({ serviceId: service.id, barberId: barber.id, date, time, name: user ? undefined : guestName, email: user ? undefined : guestEmail })
      if (result?.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
        return
      }

      if (result?.appointment?.status !== "CONFIRMADA") {
        throw new Error("El servidor no confirmó la cita ni devolvió un enlace de pago.")
      }

      setBooked(true)
      setTrackingCode(result.trackingCode ?? "")
      setConfirmationOpen(false)
    } catch (error) {
      setBookingError(getApiErrorMessage(error, "No se pudo crear la reserva."))
    } finally {
      setSubmitting(false)
    }
  }

  const loginState = {
    from: { pathname: location.pathname, search: location.search },
    bookingDraft: { serviceId: service?.id, barberId, date, time },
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

      {optionsError && <p role="alert" className="mt-5 text-sm text-destructive">{optionsError}</p>}
      {bookingError && <p role="alert" className="mt-5 text-sm text-destructive">{bookingError}</p>}
      {!loadingOptions && !optionsError && (!services.length || !barbers.length) && <p className="mt-8 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">No hay servicios o barberos disponibles para reservar todavía.</p>}

      <div className="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-10">
          <Section title="Servicio">
            {loadingOptions ? <p className="text-sm text-muted-foreground">Cargando servicios…</p> : service ? <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-border bg-card p-5">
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
              <label className="sr-only" htmlFor="booking-service">Servicio</label>
              <select id="booking-service" value={service.id} onChange={(event) => { setSelectedServiceId(event.target.value); setTime(""); setSlots([]); setLoadingSlots(true) }} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm sm:w-auto">
                {services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div> : <p className="text-sm text-muted-foreground">No hay servicios disponibles.</p>}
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
                    onChange={() => { setBarberId(item.id); setTime(""); setSlots([]); setLoadingSlots(true) }}
                  />
                  {item.profilePhotoUrl ? <img src={item.profilePhotoUrl} alt="" className="size-9 rounded-full object-cover" /> : <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">{item.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2)}</span>}
                  <span className="text-sm font-medium leading-tight">
                    {item.name}
                    <span className="block text-xs font-normal opacity-60">{item.experienceYears ? `${item.experienceYears} años de experiencia` : "Barbero"}</span>
                  </span>
                </label>
              ))}
              {!barbers.length && !loadingOptions && <p className="text-sm text-muted-foreground">No hay barberos disponibles.</p>}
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
                      setSlots([])
                      setLoadingSlots(true)
                    }}
                  />
                  <span className="text-xs capitalize opacity-70">{dayLabel(day, { weekday: "short" })}</span>
                  <span className="font-heading text-2xl font-medium tabular-nums">{Number(day.slice(8))}</span>
                </label>
              ))}
            </div>
            {loadingSlots ? <p className="text-sm text-muted-foreground">Consultando disponibilidad…</p> : (
              <div role="radiogroup" aria-label="Horario disponible" className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {slots.map((slot) => (
                  <label
                    key={slot}
                    className={`rounded-xl border border-border bg-card py-2.5 text-center text-sm tabular-nums transition-colors cursor-pointer hover:border-foreground/40 ${pick}`}
                  >
                    <input
                      type="radio"
                      name="time"
                      className="sr-only"
                      checked={time === slot}
                      onChange={() => setTime(slot)}
                    />
                    {slot}
                  </label>
                ))}
                {!slots.length && <p className="col-span-full text-sm text-muted-foreground">No hay horas disponibles para esta fecha.</p>}
              </div>
            )}
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="font-heading text-xl font-medium tracking-tight">Tu reserva</h2>
            <dl className="mt-5 space-y-3 text-sm">
              {[
                ["Servicio", service?.name ?? "Selecciona un servicio"],
                ["Barbero", barber?.name ?? "Selecciona un barbero"],
                ["Fecha", time ? `${dayLabel(date, { weekday: "short", day: "numeric", month: "short" })}, ${time}` : "Falta elegir hora"],
                ["Duración", service ? `${service.duration} min` : "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className={`text-right font-medium ${!time && label === "Fecha" ? "text-muted-foreground" : ""}`}>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex items-end justify-between border-t border-dashed border-input pt-5">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-heading text-3xl font-semibold tracking-tight tabular-nums">{service ? formatCLP(service.price) : "—"}</span>
            </div>
            {booked ? (
              <div className="mt-6 space-y-3 text-center">
                <p className="flex items-center justify-center gap-2 text-sm font-medium"><Check size={16} /> Hora reservada</p>
                <p className="text-xs leading-5 text-muted-foreground">Te enviaremos el comprobante al correo ingresado.</p>
                {trackingCode && <p className="rounded-lg bg-muted p-3 text-sm">ID de seguimiento: <strong>{trackingCode}</strong></p>}
                <Link to="/mis-citas" className="block"><Button className="h-11 w-full">Ver mis citas</Button></Link>
                <Button variant="ghost" className="w-full" onClick={reset}>Hacer otra reserva</Button>
              </div>
            ) : !user ? (
              <div className="mt-6 space-y-3">
                <input className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" placeholder="Tu nombre" value={guestName} onChange={(event) => setGuestName(event.target.value)} />
                <input className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" type="email" placeholder="Tu correo" value={guestEmail} onChange={(event) => setGuestEmail(event.target.value)} />
                <Button className="h-12 w-full" disabled={!time || !guestName.trim() || !guestEmail.trim() || submitting} onClick={() => setConfirmationOpen(true)}>Reservar sin iniciar sesión</Button>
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
            {service && <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Pago seguro con Webpay o Mercado Pago. Reembolso del 100% si cancelas con 3 horas o más; 50% si es con menos anticipación.
            </p>}
          </div>
        </aside>
      </div>

      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        {service && barber && <DialogContent>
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
        </DialogContent>}
      </Dialog>
    </main>
  )
}
