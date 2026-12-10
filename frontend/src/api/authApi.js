import { axiosClient, setAuthToken } from "@/api/axiosClient"

function normalizeRole(role) {
  const normalizedRole = String(role ?? "").toUpperCase()
  const roles = {
    CLIENT: "cliente",
    ROLE_CLIENT: "cliente",
    CLIENTE: "cliente",
    ROLE_CLIENTE: "cliente",
    BARBER: "barbero",
    ROLE_BARBER: "barbero",
    BARBERO: "barbero",
    ROLE_BARBERO: "barbero",
    ADMIN: "admin",
    ROLE_ADMIN: "admin",
  }

  const mappedRole = roles[normalizedRole]
  if (!mappedRole) throw new Error("El servidor devolvió un rol no reconocido.")
  return mappedRole
}

function normalizeUser(data) {
  const user = data?.user ?? data
  if (!user?.id || !user?.email) {
    throw new Error("El servidor respondió sin los datos de sesión esperados.")
  }

  return {
    id: user.id,
    name: user.name ?? user.nombre ?? "",
    email: user.email,
    role: normalizeRole(user.role ?? user.rol),
  }
}

export async function getCurrentUser() {
  const { data } = await axiosClient.get("/me")
  return normalizeUser(data)
}

export async function loginWithPassword(credentials) {
  const { data } = await axiosClient.post("/auth/login", credentials)
  if (typeof data?.token !== "string" || !data.token) {
    throw new Error("El servidor no devolvió un token de acceso.")
  }
  setAuthToken(data.token)
  return getCurrentUser()
}

export async function registerClient(account) {
  await axiosClient.post("/auth/register", account)
  return loginWithPassword({ email: account.email, password: account.password })
}

export async function logoutFromServer() {
  setAuthToken(null)
}

export async function getGoogleAuthorizationUrl() {
  const authorizationUrl = new URL(
    import.meta.env.VITE_GOOGLE_URL || "http://localhost:8080/oauth2/authorization/google",
    window.location.origin,
  )
  const apiOrigin = new URL(
    import.meta.env.VITE_API_URL || "/api",
    window.location.origin,
  ).origin
  if (
    !["http:", "https:"].includes(authorizationUrl.protocol) ||
    authorizationUrl.pathname !== "/oauth2/authorization/google" ||
    authorizationUrl.origin !== apiOrigin
  ) {
    throw new Error("La URL de inicio de sesión con Google no es válida.")
  }
  return authorizationUrl.toString()
}
