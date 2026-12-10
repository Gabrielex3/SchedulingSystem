import { axiosClient } from "@/api/axiosClient"

const serviceView = (service) => ({
  ...service,
  id: String(service.id),
  duration: service.minutes,
  price: Number(service.price),
})

const postView = (post) => ({
  ...post,
  id: String(post.id),
  date: post.date,
})

function barberView(barber) {
  return {
    id: String(barber.id),
    name: barber.name,
    specialty: barber.specialty,
    description: barber.bio ?? "",
    profilePhotoUrl: barber.photo ?? "",
    experienceYears: null,
    services: [],
  }
}

function adminBarberView(barber) {
  return {
    ...barberView({
      id: barber.id,
      name: barber.user.name,
      specialty: barber.specialty,
      bio: barber.bio,
      photo: barber.photo,
    }),
    id: String(barber.user.id),
    userId: String(barber.user.id),
    barberId: String(barber.id),
    email: barber.user.email,
    phone: barber.user.phone ?? "",
  }
}

function reservationView(reservation) {
  const [date, time] = reservation.start.split("T")
  const status = {
    CONFIRMED: "CONFIRMADA",
    CANCELLED: "CANCELADA",
    PENDING_PAYMENT: "PENDIENTE_PAGO",
    COMPLETED: "COMPLETADA",
    NO_SHOW: "NO_ASISTIO",
  }[reservation.status] ?? reservation.status

  return {
    id: String(reservation.id),
    clientName: reservation.client,
    barberName: reservation.barber,
    barberId: String(reservation.barberId),
    serviceName: reservation.service,
    serviceId: String(reservation.serviceId),
    price: Number(reservation.price),
    duration: reservation.duration,
    date,
    time: time.slice(0, 5),
    status,
    checkoutUrl: reservation.checkoutUrl,
    trackingCode: reservation.trackingCode,
    email: reservation.email,
    rescheduleCount: reservation.rescheduleCount ?? 0,
    guestReservation: reservation.guestReservation ?? false,
  }
}

export async function getServices() {
  const { data } = await axiosClient.get("/public/services")
  return data.map(serviceView)
}

export async function createService(service) {
  const { data } = await axiosClient.post("/admin/services", {
    name: service.name,
    description: service.description,
    minutes: Number(service.duration),
    price: Number(service.price),
  })
  return serviceView(data)
}

export async function updateService(id, service) {
  const { data } = await axiosClient.put(`/admin/services/${encodeURIComponent(id)}`, {
    name: service.name,
    description: service.description,
    minutes: Number(service.duration),
    price: Number(service.price),
  })
  return serviceView(data)
}

export async function deleteService(id) {
  await axiosClient.delete(`/admin/services/${encodeURIComponent(id)}`)
}

export async function getBlogPosts() {
  const { data } = await axiosClient.get("/public/blog")
  return data.map(postView)
}

export async function createBlogPost(post) {
  const { data } = await axiosClient.post("/admin/blog", post)
  return postView(data)
}

export async function updateBlogPost(id, post) {
  const { data } = await axiosClient.put(`/admin/blog/${encodeURIComponent(id)}`, post)
  return postView(data)
}

export async function deleteBlogPost(id) {
  await axiosClient.delete(`/admin/blog/${encodeURIComponent(id)}`)
}

export async function getAboutDescription() {
  const { data } = await axiosClient.get("/public/about")
  return data
}

export async function getBarbers() {
  const { data } = await axiosClient.get("/public/barbers")
  return data.map(barberView)
}

export async function getMyAppointments() {
  const { data } = await axiosClient.get("/client/reservations")
  return data.map(reservationView)
}

export async function cancelAppointment(id) {
  await axiosClient.post(`/client/reservations/${encodeURIComponent(id)}/cancel`)
  return (await getMyAppointments()).find((appointment) => appointment.id === String(id))
}

export async function getAppointmentAvailability({ serviceId, barberId, date }) {
  const { data } = await axiosClient.get("/public/slots", {
    params: { service: Number(serviceId), barber: Number(barberId), date },
  })
  return data.map((slot) => slot.slice(11, 16))
}

export async function getBarberAgenda(date) {
  const { data } = await axiosClient.get("/barber/schedule", { params: { date } })
  return data.map(reservationView)
}

export async function updateBarberAppointment(id, status) {
  const backendStatus = { COMPLETADA: "COMPLETED", NO_ASISTIO: "NO_SHOW" }[status] ?? status
  const { data } = await axiosClient.patch(`/barber/reservations/${encodeURIComponent(id)}`, {
    status: backendStatus,
  })
  return reservationView(data)
}

export async function getMyBarberProfile() {
  const { data } = await axiosClient.get("/barber/profile")
  return {
    ...barberView({
      id: data.id,
      name: data.user.name,
      specialty: data.specialty,
      bio: data.bio,
      photo: data.photo,
    }),
    userId: String(data.user.id),
  }
}

export async function updateMyBarberProfile(profile) {
  const { data } = await axiosClient.put("/barber/profile", {
    specialty: profile.specialty,
    bio: profile.description,
    photo: profile.photo || "",
  })
  return {
    ...barberView({
      id: data.id,
      name: data.user.name,
      specialty: data.specialty,
      bio: data.bio,
      photo: data.photo,
    }),
    userId: String(data.user.id),
  }
}

export async function getClientProfile() {
  const { data } = await axiosClient.get("/me")
  return data
}

export async function updateClientProfile(profile) {
  const { data } = await axiosClient.put("/me", profile)
  return data
}

export async function getAdminDashboard() {
  const [barbersResponse, servicesResponse, reservationsResponse, metricsResponse] = await Promise.all([
    axiosClient.get("/admin/barbers"),
    axiosClient.get("/admin/services"),
    axiosClient.get("/admin/reservations"),
    axiosClient.get("/admin/metrics"),
  ])
  const metrics = metricsResponse.data
  const appointments = reservationsResponse.data.map(reservationView)
  const states = metrics.states ?? {}

  return {
    barbers: barbersResponse.data.map(adminBarberView),
    services: servicesResponse.data.map(serviceView),
    appointments,
    metrics: [
      { key: "income", label: "Ingresos aprobados", value: new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(Number(metrics.income)) },
      { key: "reservations", label: "Reservas registradas", value: Object.values(states).reduce((sum, total) => sum + total, 0) },
      { key: "confirmed", label: "Reservas confirmadas", value: states.CONFIRMED ?? 0 },
      { key: "barbers", label: "Barberos", value: barbersResponse.data.length },
    ],
  }
}

export async function createBarberProfile(profile) {
  const { data: user } = await axiosClient.post("/admin/barbers", {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    password: profile.password,
  })
  const { data } = await axiosClient.put(`/admin/barbers/${user.id}/profile`, {
    specialty: profile.specialty || "Barbería clásica",
    bio: profile.description || "",
    photo: profile.photo || "",
  })
  return adminBarberView(data)
}

export async function updateBarberProfile(userId, profile) {
  const { data } = await axiosClient.put(`/admin/barbers/${encodeURIComponent(userId)}/profile`, {
    specialty: profile.specialty || "Barbería clásica",
    bio: profile.description || "",
    photo: profile.photo || "",
  })
  return adminBarberView(data)
}

export async function deleteBarberProfile(userId) {
  await axiosClient.put(`/admin/users/${encodeURIComponent(userId)}/active`, { active: false })
}

export async function submitAccountRecoveryRequest(request) {
  const { data } = await axiosClient.post("/auth/account-recovery-requests", request)
  return data
}

export async function verifyAccountRecoveryCode(requestId, code, newPassword) {
  const { data } = await axiosClient.post(
    `/auth/account-recovery-requests/${encodeURIComponent(requestId)}/verify`,
    { code, ...(newPassword ? { newPassword } : {}) },
  )
  return data
}
