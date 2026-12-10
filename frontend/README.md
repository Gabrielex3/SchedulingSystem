# Casa Norte — Frontend

Interfaz inicial del sistema de agendamiento, construida con React, Vite, Tailwind CSS v4 y shadcn/ui (Base UI, preset Nova). Todos los archivos de aplicación son JavaScript/JSX.

## Desarrollo

```bash
npm install
npm run dev
```

Validaciones disponibles: `npm run lint` y `npm run build`.

## Configuración UI

- El alias `@` apunta a `src/` en `vite.config.js` y `jsconfig.json`.
- shadcn/ui se configura en `components.json`; sus componentes están en `src/components/ui/`.
- `src/lib/utils.js` exporta `cn()` usando `clsx` y `tailwind-merge`.
- `src/index.css` importa Tailwind v4, Geist y Bricolage Grotesque, y define los temas claro y oscuro.
- El selector de tema usa la preferencia del sistema como valor inicial; la selección se mantiene en memoria y no usa `localStorage`.
- El indicador de progreso de reserva usa el poste de barbería animado con CSS.

## Pantallas

- `/reservar`: selección de servicio, barbero, fecha y hora; política de reembolso antes de iniciar el pago.
- `/mis-citas`: citas próximas y pasadas, con cancelación local.
- `/agenda`: agenda diaria de barbero y actualización local de estado.
- `/admin`: métricas mock y CRUD local de servicios y artículos del blog.
- `/login` y `/registro`: acceso con correo/contraseña y con Google; usan el contrato API descrito abajo.
- `/auth/callback`: recuperación de la sesión después del retorno OAuth.

Las pantallas de agenda y administración todavía usan datos mock desde `src/data/mockData.js`. Los artículos del blog se comparten entre el panel y las páginas públicas durante la sesión de la aplicación, pero se reinician al recargar; la persistencia requiere conectar un endpoint del backend. No se guarda ningún token ni dato de usuario en `localStorage`; la sesión se obtiene del backend mediante cookie `HttpOnly`. Las peticiones mutables envían el token CSRF en `X-XSRF-TOKEN`.

## Contrato esperado del backend

Configura `VITE_API_URL` según `.env.example`. El cliente Axios usa `withCredentials` y espera:

- `GET /auth/me` → `{ user: { id, name, email, role } }`, con roles `ROLE_CLIENTE`, `ROLE_BARBERO` o `ROLE_ADMIN`.
- `POST /auth/login` → credenciales; `POST /auth/register` → `{ name, email, phone, password }`. Ambos responden con `user` y una cookie de sesión `HttpOnly`.
- `GET /auth/google/authorization-url?flow=login|register` → `{ authorizationUrl }`. El backend verifica OAuth y redirige a `/auth/callback` estableciendo la sesión segura.
- `POST /auth/logout` → invalida la sesión.
- `POST /appointments` → `{ serviceId, barberId, date, time }`. El backend debe obtener el correo del cliente desde la sesión y el correo del barbero desde su registro, no confiar en correos enviados por el navegador. Si requiere pago, responde con `checkoutUrl`; tras la aprobación del pago, el webhook confirma la cita y encola los correos para ambos. Si queda confirmada de inmediato, devuelve `{ appointment: { status: "CONFIRMADA" } }` y encola las confirmaciones.

El envío de correos y la verificación de pagos son responsabilidad del backend; el frontend no conecta directamente con Google, SMTP ni la pasarela. El backend aún debe implementar estos endpoints y las notificaciones.
