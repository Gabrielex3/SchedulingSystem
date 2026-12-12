import { useEffect, useState } from "react"
import { CalendarDays, Clock3, MapPin, Scissors, X } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { cancelGuestReservation, confirmCheckoutPayment, manageGuestReservation, rescheduleGuestReservation } from "@/api/appointmentApi"
import { useAuth } from "@/context/useAuth"
import { cancelAppointment, getAppointmentAvailability, getMyAppointments } from "@/api/barbershopApi"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { formatCLP, formatDate } from "@/lib/formatters"

export function MyAppointments() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [paymentReturn] = useState(() => ({
    query: searchParams.toString(),
    paymentStatus: searchParams.get("status") ?? searchParams.get("collection_status"),
    paymentId: searchParams.get("payment_id") ?? searchParams.get("collection_id"),
    reservationId: searchParams.get("external_reference"),
    hasPreference: searchParams.has("preference_id"),
  }))
  const { paymentStatus, paymentId, reservationId } = paymentReturn
  const isCheckoutReturn = Boolean(paymentId || paymentReturn.hasPreference) ||
    ["approved", "pending", "failure", "rejected"].includes(paymentStatus)
  const canConfirmPayment = /^[1-9]\d*$/.test(paymentId ?? "") &&
    /^[1-9]\d*$/.test(reservationId ?? "")
  const [paymentCheck, setPaymentCheck] = useState(null)
  const [dismissedPaymentId, setDismissedPaymentId] = useState(null)
  const showPaymentConfirmation = paymentCheck === "confirmed" && dismissedPaymentId !== paymentId
  const [guestEmail, setGuestEmail] = useState("")
  const [guestCode, setGuestCode] = useState("")
  const [changeDate, setChangeDate] = useState("")
  const [changeTime, setChangeTime] = useState("")
  const [availableTimes, setAvailableTimes] = useState([])
  const [policyAccepted, setPolicyAccepted] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [appointments, setAppointments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [canceling, setCanceling] = useState(false)
  const [error, setError] = useState("")
  const selected = appointments.find((appointment) => appointment.id === selectedId)
  const confirmedCount = appointments.filter((item) => item.status === "CONFIRMADA").length

  useEffect(() => {
    if (isCheckoutReturn && paymentReturn.query && searchParams.toString() === paymentReturn.query) {
      setSearchParams({}, { replace: true })
    }
  }, [isCheckoutReturn, paymentReturn.query, searchParams, setSearchParams])

  useEffect(() => {
    if (!canConfirmPayment) return undefined
    let active = true
    confirmCheckoutPayment(paymentId, reservationId)
      .then((confirmed) => { if (active) setPaymentCheck(confirmed ? "confirmed" : "pending") })
      .catch(() => { if (active) setPaymentCheck("unavailable") })
    return () => { active = false }
  }, [canConfirmPayment, paymentId, reservationId])

  useEffect(() => {
    if (!successMessage) return undefined
    const timer = setTimeout(() => setSuccessMessage(""), 5000)
    return () => clearTimeout(timer)
  }, [successMessage])

  useEffect(() => {
    let active = true
    if (!user) { setLoading(false); return undefined }
    getMyAppointments()
      .then((items) => { if (active) setAppointments(items) })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError, "No se pudieron cargar tus reservas.")) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user, paymentCheck])

  async function findGuestReservation(event) {
    event.preventDefault(); setError(""); setLoading(true)
    try { setAppointments([await manageGuestReservation(guestEmail, guestCode)]) }
    catch (requestError) { setError(getApiErrorMessage(requestError, "No se encontró la reserva.")); setAppointments([]) }
    finally { setLoading(false) }
  }

  async function confirmCancellation() {
    if (!selectedId) return
    setCanceling(true)
    setError("")
    try {
      if (selected.guestReservation && selected.email && selected.trackingCode) {
        await cancelGuestReservation(selected.email, selected.trackingCode)
        setAppointments((items) => items.map((item) => item.id === selectedId ? { ...item, status: "CANCELADA" } : item))
      } else {
        const updated = await cancelAppointment(selectedId)
        setAppointments((items) => items.map((item) => item.id === selectedId ? updated : item))
      }
      setSelectedId(null)
      setSuccessMessage("Tu reserva fue cancelada correctamente.")
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo cancelar la reserva."))
    } finally {
      setCanceling(false)
    }
  }

  async function loadTimes(date) {
    setChangeDate(date); setChangeTime(""); setError("")
    try { setAvailableTimes(await getAppointmentAvailability({ serviceId: selected.serviceId ?? selected.service?.id, barberId: selected.barberId, date })) }
    catch (requestError) { setError(getApiErrorMessage(requestError, "No se pudieron cargar los horarios.")) }
  }

  async function confirmReschedule() {
    if (!selected || !changeDate || !changeTime) return
    setCanceling(true); setError("")
    try {
      const updated = selected.guestReservation && selected.email && selected.trackingCode
        ? await rescheduleGuestReservation(selected.email, selected.trackingCode, `${changeDate}T${changeTime}:00`)
        : null
      if (updated) setAppointments((items) => items.map((item) => item.id === selected.id ? updated : item))
      setSelectedId(null)
      setSuccessMessage("Tu reserva fue actualizada correctamente.")
    } catch (requestError) { setError(getApiErrorMessage(requestError, "No se pudo cambiar la hora.")) }
    finally { setCanceling(false) }
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-5xl px-5 py-12 sm:px-8">
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-xs font-medium text-primary">Tu espacio</p><h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Mis citas</h1><p className="mt-2 text-sm text-muted-foreground">Tus reservas e historial personal.</p></div>
        <Link to="/reservar"><Button className="gap-2"><Scissors size={15} /> Reservar otra hora</Button></Link>
      </div>
      {paymentCheck === "confirmed" && <p role="status" className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-700">Pago confirmado. Revisa tu correo para ver el comprobante.</p>}
      {canConfirmPayment && paymentCheck === null && <p role="status" className="mb-6 text-sm text-muted-foreground">Estamos verificando tu pago con Mercado Pago…</p>}
      {(paymentCheck === "unavailable" || (paymentStatus === "approved" && !canConfirmPayment)) && <p role="status" className="mb-6 text-sm text-muted-foreground">La confirmación del pago todavía no está disponible.</p>}
      {(paymentCheck === "pending" || (!canConfirmPayment && paymentStatus === "pending")) && <p className="mb-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-700">El pago está pendiente de confirmación. Puedes volver a intentarlo desde esta pantalla.</p>}
      {paymentStatus === "failure" && paymentCheck !== "confirmed" && <p className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">El pago no fue aprobado. Tu reserva sigue pendiente y puedes reintentar el pago.</p>}
      {!user && <form onSubmit={findGuestReservation} className="mb-8 rounded-2xl border border-border p-5"><h2 className="font-medium">Gestionar reserva</h2><p className="mt-1 text-sm text-muted-foreground">Ingresa el correo usado y tu ID de seguimiento.</p><div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><input required type="email" placeholder="Correo" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} className="rounded-xl border border-input bg-background px-3 py-2 text-sm" /><input required placeholder="RES-XXXXXXXXXX" value={guestCode} onChange={(e) => setGuestCode(e.target.value)} className="rounded-xl border border-input bg-background px-3 py-2 text-sm" /><Button type="submit">Buscar</Button></div></form>}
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
                    {appointment.trackingCode && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        ID de seguimiento <span className="select-all font-mono font-medium text-foreground">{appointment.trackingCode}</span>
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><CalendarDays size={13} />{formatDate(appointment.date)}</span><span className="flex items-center gap-1.5"><Clock3 size={13} />{appointment.time} · {appointment.duration} min</span>{appointment.location && <span className="flex items-center gap-1.5"><MapPin size={13} />{appointment.location}</span>}</div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-end"><span className="font-semibold">{formatCLP(appointment.price)}</span>{appointment.status === "PENDIENTE_PAGO" && appointment.checkoutUrl && <Button size="sm" onClick={() => window.location.assign(appointment.checkoutUrl)}>Pagar</Button>}{upcoming && <Button size="sm" variant="outline" className="gap-1.5 text-muted-foreground hover:text-destructive" onClick={() => { setPolicyAccepted(false); setSelectedId(appointment.id) }}><X size={14} /> Gestionar</Button>}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Todavía no tienes reservas.</p>}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open && !canceling) setSelectedId(null) }}>
        <DialogContent><DialogHeader><DialogTitle>Gestionar reserva</DialogTitle><DialogDescription>{selected ? `${selected.service?.name ?? selected.serviceName} · ${formatDate(selected.date)} a las ${selected.time}.` : ""}</DialogDescription></DialogHeader><div className="space-y-3">{selected?.rescheduleCount < 1 ? <><Button variant="outline" className="w-full" onClick={() => { setChangeDate(""); setAvailableTimes([]) }}>Elegir otra fecha y hora</Button>{selected && <><input type="date" min={new Date().toISOString().slice(0, 10)} value={changeDate} onChange={(event) => loadTimes(event.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />{availableTimes.length > 0 && <select value={changeTime} onChange={(event) => setChangeTime(event.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"><option value="">Selecciona una hora</option>{availableTimes.map((time) => <option key={time} value={time}>{time}</option>)}</select>}<Button className="w-full" disabled={!changeDate || !changeTime || canceling} onClick={confirmReschedule}>Guardar nueva hora</Button></>}</> : <p className="rounded-lg bg-muted p-3 text-sm">Ya utilizaste el único cambio de horario permitido.</p>}<label className="flex gap-2 rounded-lg border border-border p-3 text-xs leading-5"><input type="checkbox" checked={policyAccepted} onChange={(event) => setPolicyAccepted(event.target.checked)} />He leído y acepto la política de cancelación: 100% de devolución con 3 horas o más, y 50% con menos de 3 horas.</label></div><DialogFooter><Button variant="outline" disabled={canceling} onClick={() => setSelectedId(null)}>Cerrar</Button><Button variant="destructive" disabled={canceling || !policyAccepted} onClick={confirmCancellation}>{canceling ? "Cancelando…" : "Cancelar y aceptar política"}</Button></DialogFooter></DialogContent>
      </Dialog>
      <Dialog open={showPaymentConfirmation} onOpenChange={(open) => { if (!open) setDismissedPaymentId(paymentId) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tu cita fue aceptada correctamente</DialogTitle>
            <DialogDescription>
              Tu pago está confirmado. Revisa tu correo para ver el comprobante de la reserva.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setDismissedPaymentId(paymentId)}>Ver mis citas</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(successMessage)} onOpenChange={(open) => { if (!open) setSuccessMessage("") }}>
        <DialogContent><DialogHeader><DialogTitle>Reserva actualizada</DialogTitle><DialogDescription>{successMessage}</DialogDescription></DialogHeader><DialogFooter><Button onClick={() => setSuccessMessage("")}>Cerrar</Button></DialogFooter></DialogContent>
      </Dialog>
    </main>
  )
}
