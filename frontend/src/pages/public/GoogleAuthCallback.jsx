import { useEffect } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { setAuthToken } from "@/api/axiosClient"
import { useAuth } from "@/context/useAuth"
import { getHomeByRole } from "@/lib/roles"
import { Button } from "@/components/ui/button"

export function GoogleAuthCallback() {
  const { user, loading, sessionError, refreshSession } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const googleError = params.get("error")
  let errorMessage
  if (googleError === "google") {
    errorMessage = "No se pudo completar el acceso con Google. Vuelve a intentarlo."
  } else if (googleError === "google_account") {
    errorMessage = "Este acceso con Google no está habilitado para tu cuenta. Si te registraste con correo, inicia sesión con tu contraseña."
  }

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token")
    if (token) {
      setAuthToken(token)
      window.history.replaceState(null, "", window.location.pathname)
      refreshSession()
    }
  }, [refreshSession])

  useEffect(() => {
    if (!loading && user) {
      navigate(getHomeByRole(user.role), { replace: true })
    }
  }, [loading, navigate, user])

  return (
    <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-lg place-items-center px-5 py-12">
      <div className="w-full space-y-4 rounded-3xl border border-border bg-card p-7 text-center">
        <h1 className="font-heading text-2xl font-semibold">Conectando tu cuenta</h1>
        {loading && <p className="text-sm text-muted-foreground">Verificando la sesión con el servidor...</p>}
        {!loading && !user && (
          <>
            <p role="alert" className="text-sm text-destructive">
              {errorMessage || sessionError || "No se recibió una sesión válida desde Google."}
            </p>
            <Link to="/login"><Button variant="outline">Volver a iniciar sesión</Button></Link>
          </>
        )}
      </div>
    </main>
  )
}
