import { useState } from "react"
import { Navigate, Route, Routes, useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/axiosClient"
import { AdminDashboard } from "@/pages/admin/AdminDashboard"
import { BarberAgenda } from "@/pages/barber/BarberAgenda"
import { MyAppointments } from "@/pages/client/MyAppointments"
import { BookingFlow } from "@/pages/public/BookingFlow"
import { Blog } from "@/pages/public/Blog"
import { GoogleAuthCallback } from "@/pages/public/GoogleAuthCallback"
import { Home } from "@/pages/public/Home"
import { Login } from "@/pages/public/Login"
import { Register } from "@/pages/public/Register"
import { Servicios } from "@/pages/public/Servicios"
import { Navbar } from "@/components/layout/Navbar"
import { useAuth } from "@/context/useAuth"
import { getHomeByRole } from "@/lib/roles"

function App() {
  const [demoRole, setDemoRole] = useState("cliente")
  const [actionError, setActionError] = useState("")
  const { user, logout, sessionError } = useAuth()
  const navigate = useNavigate()

  function changeRole(nextRole) {
    setDemoRole(nextRole)
    navigate(getHomeByRole(nextRole))
  }

  async function handleLogout() {
    setActionError("")
    try {
      await logout()
      setDemoRole("cliente")
      navigate("/login")
    } catch (error) {
      setActionError(getApiErrorMessage(error, "No se pudo cerrar la sesión."))
    }
  }

  const visibleError = actionError || sessionError

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar
        role={user?.role ?? demoRole}
        user={user}
        onRoleChange={changeRole}
        onLogout={handleLogout}
      />
      {visibleError && (
        <p role="status" className="border-b border-destructive/20 bg-destructive/5 px-5 py-2 text-center text-sm text-destructive">
          {visibleError}
        </p>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/servicios" element={<Servicios />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/reservar" element={<BookingFlow />} />
        <Route path="/mis-citas" element={<MyAppointments />} />
        <Route path="/agenda" element={<BarberAgenda />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/auth/callback" element={<GoogleAuthCallback />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
