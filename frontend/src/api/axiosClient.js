import axios from "axios"

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
  },
})

export function getApiErrorMessage(error, fallback = "No se pudo completar la solicitud.") {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message ?? error.response?.data?.detail
    if (typeof message === "string" && message.trim()) return message
    if (error.response?.status === 401) return "Inicia sesión para continuar."
    if (!error.response) return "No se pudo conectar con el servidor. Inténtalo nuevamente."
  }

  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function isUnauthorizedError(error) {
  return axios.isAxiosError(error) && error.response?.status === 401
}
