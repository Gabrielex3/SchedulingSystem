import { axiosClient } from "@/api/axiosClient"

export async function createAppointment({ serviceId, barberId, date, time }) {
  const { data } = await axiosClient.post("/appointments", {
    serviceId,
    barberId,
    date,
    time,
  })

  return data
}
