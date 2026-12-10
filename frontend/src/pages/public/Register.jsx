import { useState } from "react"
import { ArrowLeft, Scissors } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/context/useAuth"
import { getHomeByRole } from "@/lib/roles"

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setSubmitting(true)
    setError("")

    try {
      const user = await register({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        password: formData.get("password"),
      })
      const returnPath = location.state?.from?.pathname ?? getHomeByRole(user.role)
      const returnState = location.state?.bookingDraft
        ? { bookingDraft: location.state.bookingDraft }
        : undefined
      navigate(
        { pathname: returnPath, search: location.state?.from?.search ?? "" },
        { replace: true, state: returnState },
      )
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo crear la cuenta."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative grid min-h-[calc(100vh-76px)] place-items-center overflow-hidden px-5 py-12">
      <div className="spotlight-grid pointer-events-none absolute inset-0" />
      <Card className="relative w-full max-w-md border-foreground/[0.08] bg-card/95 shadow-2xl">
        <CardHeader className="items-center pb-2 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary"><Scissors size={21} /></span>
          <CardTitle className="text-2xl">Crea tu cuenta</CardTitle>
          <CardDescription>Reserva y administra tus próximas visitas.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2"><Label htmlFor="register-name">Nombre completo</Label><Input id="register-name" name="name" autoComplete="name" required className="h-11 bg-background" /></div>
            <div className="space-y-2"><Label htmlFor="register-email">Correo electrónico</Label><Input id="register-email" name="email" type="email" autoComplete="email" required className="h-11 bg-background" /></div>
            <div className="space-y-2"><Label htmlFor="register-phone">Teléfono</Label><Input id="register-phone" name="phone" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" required className="h-11 bg-background" /></div>
            <div className="space-y-2"><Label htmlFor="register-password">Contraseña</Label><Input id="register-password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required className="h-11 bg-background" /></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="h-11 w-full" disabled={submitting}>
              {submitting ? "Creando cuenta..." : "Crear cuenta"}
            </Button>
          </form>
          <div className="my-5 relative text-center">
            <span className="relative z-10 bg-card px-3 text-xs text-muted-foreground">o regístrate con</span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-foreground/[0.08]" />
          </div>
          <GoogleAuthButton flow="register">Crear cuenta con Google</GoogleAuthButton>
          <Link to="/login" state={location.state} className="mt-5 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={14} /> Volver a ingresar
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}
