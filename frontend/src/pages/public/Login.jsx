import { useState } from "react"
import { ArrowRight, Scissors } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/context/useAuth"
import { getHomeByRole } from "@/lib/roles"

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const user = await login({ email, password })
      const returnPath = location.state?.from?.pathname ?? getHomeByRole(user.role)
      const returnState = location.state?.bookingDraft
        ? { bookingDraft: location.state.bookingDraft }
        : undefined
      navigate(
        { pathname: returnPath, search: location.state?.from?.search ?? "" },
        { replace: true, state: returnState },
      )
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo iniciar sesión."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative grid min-h-[calc(100vh-76px)] place-items-center overflow-hidden px-5 py-12">
      <div className="spotlight-grid pointer-events-none absolute inset-0" />
      <Card className="relative w-full max-w-md border-foreground/[0.08] bg-card/95 shadow-2xl">
        <CardHeader className="items-center pb-2 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
            <Scissors size={21} />
          </span>
          <CardTitle className="text-2xl">Qué bueno verte</CardTitle>
          <CardDescription>Ingresa a tu cuenta de la barbería.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-4">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="login-email">Correo electrónico</Label>
              <Input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="h-11 bg-background" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Contraseña</Label>
              <Input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required className="h-11 bg-background" />
            </div>
            <div className="-mt-2 flex justify-between gap-3 text-xs">
              <Link to="/recuperar-cuenta" className="text-muted-foreground hover:text-primary hover:underline">Olvidé mi contraseña</Link>
              <Link to="/recuperar-cuenta" state={{ requestType: "email" }} className="text-muted-foreground hover:text-primary hover:underline">Olvidé mi correo</Link>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="h-11 w-full gap-2" disabled={submitting}>
              {submitting ? "Ingresando..." : <>Ingresar <ArrowRight size={15} /></>}
            </Button>
          </form>

          <div className="relative py-1 text-center">
            <span className="relative z-10 bg-card px-3 text-xs text-muted-foreground">o continúa con</span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-foreground/[0.08]" />
          </div>
          <GoogleAuthButton flow="login">Continuar con Google</GoogleAuthButton>
          <p className="text-center text-sm text-muted-foreground">
            ¿Aún no tienes cuenta? <Link to="/registro" state={location.state} className="font-medium text-primary hover:underline">Regístrate</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
