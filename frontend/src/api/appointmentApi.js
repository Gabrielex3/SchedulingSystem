import { axiosClient } from "@/api/axiosClient"

export async function confirmCheckoutPayment(paymentId, reservationId) {
  const { data } = await axiosClient.post("/payments/confirm", null, {
    params: { paymentId, reservationId },
  })
  return data.confirmed
}


export async function createAppointment({ serviceId, barberId, date, time, email, name }) {
  const { data } = await axiosClient.post(email ? "/client/guest/reservations" : "/client/reservations", {
    serviceId: Number(serviceId),
    barberId: Number(barberId),
    start: `${date}T${time}:00`, email: email?.trim(), name: name?.trim(),
  })

  return {
    checkoutUrl: data.checkoutUrl,
    appointment: { status: data.status }, trackingCode: data.trackingCode, email: data.email,
  }
}

export async function manageGuestReservation(email, code) {
  const { data } = await axiosClient.get("/client/guest/reservations", { params: { email, code } })
  const start = data.start ?? ""
  return {
    ...data,
    checkoutUrl: data.checkoutUrl,
    trackingCode: data.trackingCode,
    rescheduleCount: data.rescheduleCount ?? 0,
    guestReservation: true,
    date: start.slice(0, 10),
    time: start.slice(11, 16),
    serviceName: data.service,
    serviceId: data.serviceId,
    barberName: data.barber,
    service: { name: data.service },
    barber: { name: data.barber },
    status: data.status === "CONFIRMED" ? "CONFIRMADA" : data.status === "CANCELLED" ? "CANCELADA" : data.status,
  }
}

export async function rescheduleGuestReservation(email, code, start) {
  const { data } = await axiosClient.patch("/client/guest/reservations", { start }, { params: { email, code } })
  return manageGuestReservation(email, code).then((reservation) => ({ ...reservation, ...data }))
}

export async function cancelGuestReservation(email, code) {
  await axiosClient.delete("/client/guest/reservations", { params: { email, code } })
}
