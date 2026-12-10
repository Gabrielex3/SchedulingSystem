import { axiosClient } from "@/api/axiosClient"

function normalizeRole(role) {
  const normalizedRole = String(role ?? "").toUpperCase()
  const roles = {
    CLIENTE: "cliente",
    ROLE_CLIENTE: "cliente",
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
  const { data } = await axiosClient.get("/auth/me")
  return normalizeUser(data)
}

export async function loginWithPassword(credentials) {
  const { data } = await axiosClient.post("/auth/login", credentials)
  return normalizeUser(data)
}

export async function registerClient(account) {
  const { data } = await axiosClient.post("/auth/register", account)
  return normalizeUser(data)
}

export async function logoutFromServer() {
  await axiosClient.post("/auth/logout")
}

export async function getGoogleAuthorizationUrl(flow) {
  const { data } = await axiosClient.get("/auth/google/authorization-url", {
    params: { flow },
  })

  if (typeof data?.authorizationUrl !== "string" || !data.authorizationUrl) {
    throw new Error("El servidor no devolvió la URL de autorización de Google.")
  }

  const authorizationUrl = new URL(data.authorizationUrl)
  if (authorizationUrl.protocol !== "https:" || authorizationUrl.hostname !== "accounts.google.com") {
    throw new Error("El servidor devolvió una URL de autorización de Google no válida.")
  }

  return authorizationUrl.toString()
}
