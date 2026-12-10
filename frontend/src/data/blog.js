export const posts = [
  {
    id: "cuidar-barba-visitas",
    title: "Cómo cuidar tu barba entre visitas",
    category: "Barba",
    date: "2026-11-28",
    read: 4,
    excerpt: "Una rutina sencilla de limpieza e hidratación mantiene la barba ordenada y cómoda entre perfilados.",
  },
  {
    id: "corte-forma-rostro",
    title: "Cómo elegir un corte según la forma de tu rostro",
    category: "Cortes",
    date: "2026-11-14",
    read: 5,
    excerpt: "Conocer las proporciones de tu rostro ayuda a encontrar un corte que acompañe tu estilo.",
  },
  {
    id: "perfilado-toalla-caliente",
    title: "Por qué el perfilado con toalla caliente marca la diferencia",
    category: "Servicios",
    date: "2026-10-30",
    read: 3,
    excerpt: "El calor prepara la piel y el vello para un perfilado tradicional más cómodo y preciso.",
  },
  {
    id: "frecuencia-corte-pelo",
    title: "Cada cuánto conviene cortarse el pelo",
    category: "Cortes",
    date: "2026-10-12",
    read: 3,
    excerpt: "La frecuencia ideal depende del largo, la forma del corte y cómo te gusta llevarlo.",
  },
]

export function formatPostDate(date) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`))
}
