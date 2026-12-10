export const services = [
  {
    id: "corte-clasico",
    name: "Corte clásico",
    description: "Corte personalizado, lavado y acabado.",
    duration: 45,
    price: 12000,
  },
  {
    id: "corte-barba",
    name: "Corte + barba",
    description: "Un look completo, cuidado al detalle.",
    duration: 75,
    price: 20000,
  },
  {
    id: "perfilado",
    name: "Perfilado de barba",
    description: "Toalla caliente y perfilado tradicional.",
    duration: 30,
    price: 9000,
  },
]

export const barbers = [
  { id: "matias", name: "Matías Rojas", title: "Barbero senior", initials: "MR" },
  { id: "diego", name: "Diego Fuentes", title: "Barbero", initials: "DF" },
  { id: "sebastian", name: "Sebastián Vega", title: "Barbero senior", initials: "SV" },
]

export const timeSlots = [
  "09:00", "09:45", "10:30", "11:15", "12:00", "12:45",
  "14:00", "14:45", "15:30", "16:15", "17:00", "17:45",
]

export function dateOffset(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function formatDate(date, options = { weekday: "long", day: "numeric", month: "long" }) {
  return new Intl.DateTimeFormat("es-CL", options).format(new Date(`${date}T12:00:00`))
}

export function formatCLP(amount) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getInitialAppointments() {
  return [
    {
      id: "cita-1",
      client: "Camila Soto",
      service: "Corte + barba",
      barber: "Matías Rojas",
      date: dateOffset(0),
      time: "10:30",
      status: "CONFIRMADA",
    },
    {
      id: "cita-2",
      client: "Nicolás Pérez",
      service: "Corte clásico",
      barber: "Diego Fuentes",
      date: dateOffset(0),
      time: "11:15",
      status: "CONFIRMADA",
    },
    {
      id: "cita-3",
      client: "Tomás Muñoz",
      service: "Perfilado de barba",
      barber: "Matías Rojas",
      date: dateOffset(0),
      time: "12:00",
      status: "CONFIRMADA",
    },
  ]
}
