import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { submitAccountRecoveryRequest } from "@/api/barbershopApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function AccountRecovery() {
  const location = useLocation()
  const [requestType, setRequestType] = useState(location.state?.requestType === "email" ? "email" : "password")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setSubmitting(true)
    setError("")
    try {
      await submitAccountRecoveryRequest({
        requestType,
        accountEmail: requestType === "password" ? fields.get("accountEmail") : undefined,
        contactEmail: fields.get("contactEmail"),
        fullName: requestType === "email" ? fields.get("fullName") : undefined,
        phone: requestType === "email" ? fields.get("phone") : undefined,
      })
      setSent(true)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo enviar la solicitud."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center px-5 py-12">
      <Card className="w-full max-w-lg border-foreground/[0.08] bg-card">
        <CardHeader>
          <CardTitle>Recuperar acceso</CardTitle>
          <CardDescription>Envía una solicitud segura al equipo de la barbería. No cambiaremos el correo ni la contraseña desde este formulario.</CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div role="status" className="space-y-4">
              <p className="text-sm leading-6">Si los datos permiten validar la solicitud, recibirás instrucciones en el correo de contacto ingresado.</p>
              <Link to="/login" className="text-sm font-medium text-primary hover:underline">Volver a ingresar</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <fieldset className="space-y-3">
                <legend className="mb-2 text-sm font-medium">¿Qué necesitas recuperar?</legend>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm">
                  <input type="radio" name="requestType" value="password" checked={requestType === "password"} onChange={() => setRequestType("password")} />
                  <span><span className="block font-medium">Olvidé mi contraseña</span><span className="text-xs text-muted-foreground">Indica el correo asociado a tu cuenta.</span></span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm">
                  <input type="radio" name="requestType" value="email" checked={requestType === "email"} onChange={() => setRequestType("email")} />
                  <span><span className="block font-medium">Olvidé mi correo</span><span className="text-xs text-muted-foreground">El equipo verificará tu identidad antes de ayudarte.</span></span>
                </label>
              </fieldset>
              {requestType === "password" ? (
                <div className="space-y-2"><Label htmlFor="account-email">Correo de la cuenta</Label><Input id="account-email" name="accountEmail" type="email" autoComplete="email" required /></div>
              ) : (
                <>
                  <div className="space-y-2"><Label htmlFor="recovery-name">Nombre completo</Label><Input id="recovery-name" name="fullName" autoComplete="name" required /></div>
                  <div className="space-y-2"><Label htmlFor="recovery-phone">Teléfono asociado (si lo recuerdas)</Label><Input id="recovery-phone" name="phone" type="tel" autoComplete="tel" /></div>
                </>
              )}
              <div className="space-y-2"><Label htmlFor="contact-email">Correo de contacto para recibir la respuesta</Label><Input id="contact-email" name="contactEmail" type="email" autoComplete="email" required /></div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Enviando…" : "Enviar solicitud"}</Button>
              <p className="text-xs leading-5 text-muted-foreground">La verificación y el envío de instrucciones dependen del backend; la respuesta no confirmará si una cuenta existe.</p>
              <p className="text-center text-sm text-muted-foreground"><Link to="/login" className="font-medium text-primary hover:underline">Volver al inicio de sesión</Link></p>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
