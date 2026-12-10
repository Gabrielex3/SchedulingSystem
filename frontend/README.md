# Sistema de agendamiento — Frontend

Interfaz React + Vite + Tailwind CSS v4. No incluye servidor ni base de datos. No hay cuentas, reservas, barberos, servicios, publicaciones o métricas de ejemplo; las pantallas usan estados vacíos hasta que el backend entregue datos.

## Desarrollo

```bash
npm install
npm run dev
```

Validaciones: `npm run lint` y `npm run build`.

Configura `VITE_API_URL` en `.env` con la URL del backend. `.env.example` solo muestra el valor local esperado; no configura ni inicia un servidor o base de datos. El cliente Axios usa cookies `HttpOnly`, `withCredentials` y el encabezado CSRF `X-XSRF-TOKEN`.

## Vistas

- `/nosotros`: perfiles públicos de barberos, descripción, experiencia, servicios y portafolio.
- `/reservar`: catálogo, selección de barbero, disponibilidad consultada al backend y creación de una reserva.
- `/mis-citas` y `/perfil`: reservas propias, historial y edición del nombre, teléfono y foto del cliente. El correo y la contraseña no son editables en este perfil.
- `/agenda` y `/perfil-barbero`: agenda diaria, perfil/ descripción propia, años de experiencia, servicios, fotos de trabajos, pagos, contabilidad mensual, clientes atendidos, cancelaciones y clientes con cancelaciones frecuentes.
- `/admin`: métricas, todas las reservas, servicios y gestión de perfiles de barberos.
- `/recuperar-cuenta`: solicitud de ayuda para recuperar correo o contraseña. La solicitud se envía al correo alternativo y el backend debe verificar identidad y responder de manera que no revele si una cuenta existe.
- `/blog`: contenido consultado desde el backend; no quedan artículos de muestra.

El cliente restringe las rutas por rol para la navegación, pero eso no sustituye autorización: el backend debe volver a validar permisos en **cada** endpoint.

## Contrato de API esperado

Las respuestas usan las propiedades específicas indicadas en cada endpoint. Los errores deben responder con `{ message }` o `{ detail }`. No se debe sembrar información de ejemplo al implementar el backend.

### Sesión y recuperación

- `GET /auth/me` → `{ user: { id, name, email, role } }`, con `ROLE_CLIENTE`, `ROLE_BARBERO` o `ROLE_ADMIN`.
- `POST /auth/login` → `{ user }` y cookie de sesión `HttpOnly`.
- `POST /auth/register` → `{ user }`, recibiendo `{ name, email, phone, password }`.
- `POST /auth/logout` → invalida sesión.
- `GET /auth/google/authorization-url?flow=login|register` → `{ authorizationUrl }`.
- `POST /auth/account-recovery-requests` recibe `{ requestType, accountEmail?, fullName?, phone? }` y devuelve un `requestId` opaco. Si los datos coinciden con una cuenta activa, el backend envía un código de seis dígitos al correo registrado. `POST /auth/account-recovery-requests/{requestId}/verify` verifica el código de un solo uso (vence en dos minutos, máximo cinco intentos); para recuperar contraseña también recibe `newPassword`.

### Catálogo, barberos y reservas

- `GET /services` → `{ services: [{ id, name, description, duration, price }] }`.
- `GET /barbers` → `{ barbers: [{ id, name, description, experienceYears, profilePhotoUrl, services, portfolioPhotos }] }`.
- `GET /appointments/availability?serviceId=&barberId=&date=` → `{ slots: ["HH:mm"] }` con solo horas disponibles.
- `POST /appointments` recibe `{ serviceId, barberId, date, time }`. El cliente se identifica desde la sesión; el backend verifica disponibilidad y reglas de negocio. Responde con `{ appointment }` o `{ checkoutUrl }`.
- `GET /appointments/mine` → `{ appointments: [...] }`; debe devolver únicamente citas del cliente autenticado.
- `POST /appointments/{id}/cancel` cancela una cita propia y devuelve `{ appointment }`.

### Cliente

- `GET /clients/me` → `{ client: { id, name, email, phone, photoUrl } }`.
- `PATCH /clients/me` recibe únicamente `{ name, phone }`. No aceptar correo ni contraseña en esta operación.
- `POST /clients/me/photo` recibe `multipart/form-data` con `photo` y devuelve `{ photoUrl }`.

### Barbero

- `GET /barbers/me` → `{ barber }`.
- `PATCH /barbers/me` recibe `{ description, experienceYears, services }`; el backend debe limitar la edición al perfil asociado a la sesión.
- `POST /barbers/me/portfolio` recibe `multipart/form-data` con `photo` y devuelve `{ photo }`.
- `GET /barbers/me/appointments?date=YYYY-MM-DD` → `{ appointments: [...] }`, exclusivamente del barbero autenticado.
- `PATCH /barbers/me/appointments/{id}` recibe `{ status }`; solo permite transiciones autorizadas.
- `GET /barbers/me/history` → `{ monthlyAccounting: { grossAmount, paymentCount, canceledCount }, payments: [{ id, paidAt, clientName, amount }], servedClients, canceledAppointments, poorlyRatedClients }`. Define y documenta en el backend el umbral objetivo para clasificar cancelaciones frecuentes; no uses juicios subjetivos.

### Administrador

- `GET /admin/dashboard` → `{ metrics, barbers, services, appointments }` para toda la barbería.
- `POST /admin/barbers`, `PATCH /admin/barbers/{id}` y `DELETE /admin/barbers/{id}` permiten gestionar perfiles. El borrado debe preservar reservas, pagos e historial (por ejemplo, baja lógica).
- `POST /admin/services`, `PATCH /admin/services/{id}` y `DELETE /admin/services/{id}` gestionan el catálogo.
- El administrador puede editar cualquier descripción de barbero; un barbero solo puede modificar la suya.

### Blog existente

- `GET /blog/posts` → `{ posts }`.
- `POST /admin/blog/posts`, `PATCH /admin/blog/posts/{id}` y `DELETE /admin/blog/posts/{id}` requieren rol administrador.

El backend también debe implementar autorización de objetos, validación de entradas, registro/auditoría de cambios, almacenamiento seguro de imágenes, retención de datos y cálculo de métricas/pagos. El frontend no conecta directamente con la base de datos, Google, SMTP ni la pasarela de pago.
