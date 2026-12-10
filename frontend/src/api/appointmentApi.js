import { axiosClient } from "@/api/axiosClient"

export async function createAppointment({ serviceId, barberId, date, time }) {
  const { data } = await axiosClient.post("/client/reservations", {
    serviceId: Number(serviceId),
    barberId: Number(barberId),
    start: `${date}T${time}:00`,
  })

  return {
    checkoutUrl: data.checkoutUrl,
    appointment: { status: data.status },
  }
}
