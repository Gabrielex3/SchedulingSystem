import { NavLink, useLocation } from "react-router-dom"
import { LogOut, Moon, Sun } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/context/useTheme"

const roleOptions = [
  { value: "cliente", label: "Cliente" },
  { value: "barbero", label: "Barbero" },
  { value: "admin", label: "Administrador" },
]

const roleLinks = {
  cliente: [
    { to: "/", label: "Inicio" },
    { to: "/servicios", label: "Servicios" },
    { to: "/blog", label: "Blog" },
    { to: "/mis-citas", label: "Mis citas" },
  ],
  barbero: [{ to: "/agenda", label: "Mi agenda" }],
  admin: [
    { to: "/admin", label: "Panel" },
    { to: "/admin#servicios", label: "Servicios" },
    { to: "/admin#blog", label: "Blog" },
  ],
}

export function Navbar({ role, user, onRoleChange, onLogout }) {
  const { pathname, hash } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const isActive = (to) => {
    const [path, h] = to.split("#")
    return pathname === path && (h ? hash === `#${h}` : !hash)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3 sm:px-8 sm:py-0 sm:h-16">
        <NavLink to="/" className="font-heading text-xl font-semibold tracking-tight text-foreground no-underline">
          Casa Norte
        </NavLink>

        <nav aria-label="Principal" className="order-last -mx-1 flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:mx-0 sm:w-auto sm:flex-1">
          {(roleLinks[role] ?? roleLinks.cliente).map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                isActive(to) ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-48 truncate text-xs text-muted-foreground md:block">{user.email}</span>
              <Button variant="outline" size="sm" onClick={onLogout} className="gap-1.5">
                <LogOut size={14} /> <span className="hidden sm:inline">Salir</span>
              </Button>
            </>
          ) : (
            <>
              <Select
                value={role}
                itemToStringLabel={(value) => roleOptions.find((o) => o.value === value)?.label ?? ""}
                onValueChange={onRoleChange}
              >
                <SelectTrigger aria-label="Cambiar vista de demostración" className="h-9 w-[150px] rounded-full bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <NavLink to="/login" className="hidden sm:block">
                <Button variant="outline" size="sm">Ingresar</Button>
              </NavLink>
            </>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
            className="group relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-ring/50 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Sun
              aria-hidden="true"
              className={`absolute size-[17px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                theme === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
              }`}
            />
            <Moon
              aria-hidden="true"
              className={`absolute size-[17px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                theme === "light" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0"
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  )
}
