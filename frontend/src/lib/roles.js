export const homeByRole = {
  cliente: "/",
  barbero: "/agenda",
  admin: "/admin",
}

export function getHomeByRole(role) {
  return homeByRole[role] ?? homeByRole.cliente
}
