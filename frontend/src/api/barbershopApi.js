import { axiosClient } from "@/api/axiosClient"

export async function getServices() {
  const { data } = await axiosClient.get("/services")
  return data.services
}

export async function createService(service) {
  const { data } = await axiosClient.post("/admin/services", service)
  return data.service
}

export async function updateService(id, service) {
  const { data } = await axiosClient.patch(`/admin/services/${encodeURIComponent(id)}`, service)
  return data.service
}

export async function deleteService(id) {
  await axiosClient.delete(`/admin/services/${encodeURIComponent(id)}`)
}

export async function getBlogPosts() {
  const { data } = await axiosClient.get("/blog/posts")
  return data.posts
}

export async function createBlogPost(post) {
  const { data } = await axiosClient.post("/admin/blog/posts", post)
  return data.post
}

export async function updateBlogPost(id, post) {
  const { data } = await axiosClient.patch(`/admin/blog/posts/${encodeURIComponent(id)}`, post)
  return data.post
}

export async function deleteBlogPost(id) {
  await axiosClient.delete(`/admin/blog/posts/${encodeURIComponent(id)}`)
}

export async function getBarbers() {
  const { data } = await axiosClient.get("/barbers")
  return data.barbers
}

export async function getMyAppointments() {
  const { data } = await axiosClient.get("/appointments/mine")
  return data.appointments
}

export async function cancelAppointment(id) {
  const { data } = await axiosClient.post(`/appointments/${encodeURIComponent(id)}/cancel`)
  return data.appointment
}

export async function getAppointmentAvailability({ serviceId, barberId, date }) {
  const { data } = await axiosClient.get("/appointments/availability", {
    params: { serviceId, barberId, date },
  })
  return data.slots
}

export async function getBarberAgenda(date) {
  const { data } = await axiosClient.get("/barbers/me/appointments", { params: { date } })
  return data.appointments
}

export async function updateBarberAppointment(id, status) {
  const { data } = await axiosClient.patch(`/barbers/me/appointments/${encodeURIComponent(id)}`, { status })
  return data.appointment
}

export async function getMyBarberProfile() {
  const { data } = await axiosClient.get("/barbers/me")
  return data.barber
}

export async function updateMyBarberProfile(profile) {
  const { data } = await axiosClient.patch("/barbers/me", profile)
  return data.barber
}

export async function uploadBarberPortfolioPhoto(file) {
  const body = new FormData()
  body.append("photo", file)
  const { data } = await axiosClient.post("/barbers/me/portfolio", body)
  return data.photo
}

export async function getMyBarberHistory() {
  const { data } = await axiosClient.get("/barbers/me/history")
  return data
}

export async function getClientProfile() {
  const { data } = await axiosClient.get("/clients/me")
  return data.client
}

export async function updateClientProfile(profile) {
  const { data } = await axiosClient.patch("/clients/me", profile)
  return data.client
}

export async function uploadClientPhoto(file) {
  const body = new FormData()
  body.append("photo", file)
  const { data } = await axiosClient.post("/clients/me/photo", body)
  return data.photoUrl
}

export async function getAdminDashboard() {
  const { data } = await axiosClient.get("/admin/dashboard")
  return data
}

export async function createBarberProfile(profile) {
  const { data } = await axiosClient.post("/admin/barbers", profile)
  return data.barber
}

export async function updateBarberProfile(id, profile) {
  const { data } = await axiosClient.patch(`/admin/barbers/${encodeURIComponent(id)}`, profile)
  return data.barber
}

export async function deleteBarberProfile(id) {
  await axiosClient.delete(`/admin/barbers/${encodeURIComponent(id)}`)
}

export async function submitAccountRecoveryRequest(request) {
  await axiosClient.post("/auth/account-recovery-requests", request)
}
