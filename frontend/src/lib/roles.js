export const homeByRole = {
  cliente: "/reservar",
  barbero: "/agenda",
  admin: "/admin",
}

export function getHomeByRole(role) {
  return homeByRole[role] ?? homeByRole.cliente
}
