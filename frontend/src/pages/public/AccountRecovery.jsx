import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { submitAccountRecoveryRequest, verifyAccountRecoveryCode } from "@/api/barbershopApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function AccountRecovery() {
  const location = useLocation()
  const [requestType, setRequestType] = useState(location.state?.requestType === "email" ? "email" : "password")
  const [requestId, setRequestId] = useState(null)
  const [expiresAt, setExpiresAt] = useState(null)
  const [now, setNow] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)
  const [complete, setComplete] = useState(false)
  const [recoveredEmail, setRecoveredEmail] = useState("")

  useEffect(() => {
    if (!sent) return undefined
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [sent])

  const secondsRemaining = expiresAt
    ? Math.max(0, Math.ceil((expiresAt - now) / 1000))
    : 0

  async function submitRequest(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setSubmitting(true)
    setError("")
    try {
      const request = await submitAccountRecoveryRequest({
        requestType,
        accountEmail: requestType === "password" ? fields.get("accountEmail") : undefined,
        fullName: requestType === "email" ? fields.get("fullName") : undefined,
        phone: requestType === "email" ? fields.get("phone") : undefined,
      })
      setRequestId(request.requestId)
      setExpiresAt(new Date(`${request.expiresAt}Z`).getTime())
      setNow(Date.now())
      setSent(true)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo enviar el código."))
    } finally {
      setSubmitting(false)
    }
  }

  async function verifyCode(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const code = fields.get("code")
    const newPassword = fields.get("newPassword")
    if (requestType === "password" && newPassword !== fields.get("confirmation")) {
      setError("Las contraseñas no coinciden.")
      return
    }

    setSubmitting(true)
    setError("")
    try {
      const result = await verifyAccountRecoveryCode(
        requestId,
        code,
        requestType === "password" ? newPassword : undefined,
      )
      if (!result.verified) {
        setError(result.message)
      } else {
        setRecoveredEmail(result.recoveredEmail ?? "")
        setComplete(true)
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo verificar el código."))
    } finally {
      setSubmitting(false)
    }
  }

  function requestAnotherCode() {
    setRequestId(null)
    setExpiresAt(null)
    setSent(false)
    setComplete(false)
    setRecoveredEmail("")
    setError("")
  }

  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center px-5 py-12">
      <Card className="w-full max-w-lg border-foreground/[0.08] bg-card">
        <CardHeader>
          <CardTitle>Recuperar acceso</CardTitle>
          <CardDescription>
            Recibe un código de verificación de un solo uso en el correo asociado a tu cuenta.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {complete ? (
            <div role="status" className="space-y-4">
              {requestType === "password" ? (
                <p className="text-sm leading-6">Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.</p>
              ) : (
                <p className="text-sm leading-6">El correo registrado en tu cuenta es <strong>{recoveredEmail}</strong>.</p>
              )}
              <Link to="/login" className="text-sm font-medium text-primary hover:underline">Volver a iniciar sesión</Link>
            </div>
          ) : sent ? (
            <form onSubmit={verifyCode} className="space-y-4">
              <p role="status" className="text-sm leading-6">
                Si los datos corresponden a una cuenta, se envió un código al correo registrado. {secondsRemaining > 0 ? `Vence en ${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, "0")}.` : "El código venció."} Solo puede usarse una vez.
              </p>
              <div className="space-y-2">
                <Label htmlFor="verification-code">Código de 6 dígitos</Label>
                <Input
                  id="verification-code"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                />
              </div>
              {requestType === "password" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nueva contraseña</Label>
                    <Input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={72} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password-confirmation">Confirmar nueva contraseña</Label>
                    <Input id="password-confirmation" name="confirmation" type="password" autoComplete="new-password" minLength={10} maxLength={72} required />
                  </div>
                </>
              )}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Verificando…" : requestType === "password" ? "Verificar y cambiar contraseña" : "Verificar código"}
              </Button>
              <Button type="button" variant="outline" disabled={submitting || secondsRemaining > 0} onClick={requestAnotherCode} className="w-full">
                {secondsRemaining > 0 ? `Solicitar otro código en ${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, "0")}` : "Solicitar otro código"}
              </Button>
            </form>
          ) : (
            <form onSubmit={submitRequest} className="space-y-4">
              <fieldset className="space-y-3">
                <legend className="mb-2 text-sm font-medium">¿Qué necesitas recuperar?</legend>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm">
                  <input type="radio" name="requestType" value="password" checked={requestType === "password"} onChange={() => setRequestType("password")} />
                  <span><span className="block font-medium">Olvidé mi contraseña</span><span className="text-xs text-muted-foreground">Enviaremos el código solo al correo registrado de la cuenta.</span></span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm">
                  <input type="radio" name="requestType" value="email" checked={requestType === "email"} onChange={() => setRequestType("email")} />
                  <span><span className="block font-medium">Olvidé mi correo</span><span className="text-xs text-muted-foreground">Verificaremos tu nombre y teléfono; el código llegará al correo registrado.</span></span>
                </label>
              </fieldset>
              {requestType === "password" ? (
                <div className="space-y-2">
                  <Label htmlFor="account-email">Correo registrado de la cuenta</Label>
                  <Input id="account-email" name="accountEmail" type="email" autoComplete="email" required />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="recovery-name">Nombre completo registrado</Label>
                    <Input id="recovery-name" name="fullName" autoComplete="name" maxLength={100} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recovery-phone">Teléfono registrado</Label>
                    <Input id="recovery-phone" name="phone" type="tel" autoComplete="tel" maxLength={25} required />
                  </div>
                  <p className="text-xs leading-5 text-muted-foreground">Debes poder acceder al buzón del correo asociado a tu cuenta para recibir el código.</p>
                </>
              )}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Enviando…" : "Enviar código"}
              </Button>
              <p className="text-xs leading-5 text-muted-foreground">Si el código vence, solicita uno nuevo. No confirmaremos si los datos corresponden a una cuenta.</p>
              <p className="text-center text-sm text-muted-foreground"><Link to="/login" className="font-medium text-primary hover:underline">Volver al inicio de sesión</Link></p>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
