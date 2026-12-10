import { lazy, Suspense, useState } from "react"
import { Navigate, Route, Routes, useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { Navbar } from "@/components/layout/Navbar"
import { useAuth } from "@/context/useAuth"
import { getHomeByRole } from "@/lib/roles"

const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard").then((module) => ({ default: module.AdminDashboard })))
const BarberAgenda = lazy(() => import("@/pages/barber/BarberAgenda").then((module) => ({ default: module.BarberAgenda })))
const BarberProfile = lazy(() => import("@/pages/barber/BarberProfile").then((module) => ({ default: module.BarberProfile })))
const ClientProfile = lazy(() => import("@/pages/client/ClientProfile").then((module) => ({ default: module.ClientProfile })))
const MyAppointments = lazy(() => import("@/pages/client/MyAppointments").then((module) => ({ default: module.MyAppointments })))
const AccountRecovery = lazy(() => import("@/pages/public/AccountRecovery").then((module) => ({ default: module.AccountRecovery })))
const Blog = lazy(() => import("@/pages/public/Blog").then((module) => ({ default: module.Blog })))
const BookingFlow = lazy(() => import("@/pages/public/BookingFlow").then((module) => ({ default: module.BookingFlow })))
const GoogleAuthCallback = lazy(() => import("@/pages/public/GoogleAuthCallback").then((module) => ({ default: module.GoogleAuthCallback })))
const Home = lazy(() => import("@/pages/public/Home").then((module) => ({ default: module.Home })))
const Login = lazy(() => import("@/pages/public/Login").then((module) => ({ default: module.Login })))
const Nosotros = lazy(() => import("@/pages/public/Nosotros").then((module) => ({ default: module.Nosotros })))
const Register = lazy(() => import("@/pages/public/Register").then((module) => ({ default: module.Register })))
const Servicios = lazy(() => import("@/pages/public/Servicios").then((module) => ({ default: module.Servicios })))

function App() {
  const [actionError, setActionError] = useState("")
  const { user, logout, sessionError } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    setActionError("")
    try {
      await logout()
      navigate("/login")
    } catch (error) {
      setActionError(getApiErrorMessage(error, "No se pudo cerrar la sesión."))
    }
  }

  const visibleError = actionError || sessionError

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar
        role={user?.role ?? "cliente"}
        user={user}
        onLogout={handleLogout}
      />
      {visibleError && (
        <p role="status" className="border-b border-destructive/20 bg-destructive/5 px-5 py-2 text-center text-sm text-destructive">
          {visibleError}
        </p>
      )}
      <Suspense fallback={<p className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground">Cargando página…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/reservar" element={<BookingFlow />} />
          <Route path="/mis-citas" element={<RequireRole role="cliente"><MyAppointments /></RequireRole>} />
          <Route path="/perfil" element={<RequireRole role="cliente"><ClientProfile /></RequireRole>} />
          <Route path="/agenda" element={<RequireRole role="barbero"><BarberAgenda /></RequireRole>} />
          <Route path="/perfil-barbero" element={<RequireRole role="barbero"><BarberProfile /></RequireRole>} />
          <Route path="/admin" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/recuperar-cuenta" element={<AccountRecovery />} />
          <Route path="/auth/callback" element={<GoogleAuthCallback />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  )
}

function RequireRole({ role, children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground">Verificando sesión…</p>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={getHomeByRole(user.role)} replace />
  return children
}

export default App
