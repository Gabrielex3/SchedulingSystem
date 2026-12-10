# Barbería System

API Java 21 y aplicación React para atención y reservas en hora de Santiago. Los importes están expresados en pesos chilenos.

## Desarrollo local

1. Crea la base `barberia` en MySQL 8.4 y concede al usuario de la aplicación permisos sobre esa base para ejecutar las migraciones.
2. Copia las variables de `.env.example` a `.env` en la raíz. Para `JWT_SECRET`, genera una clave con `openssl rand -base64 32`. Configura las credenciales de tu aplicación de Google y de Mercado Pago. En Google registra la URI de retorno del backend `http://localhost:8080/login/oauth2/code/google`. Para desarrollo local usa `VITE_GOOGLE_URL=http://localhost:8080/oauth2/authorization/google` en `frontend/.env.local`.
3. Configura en Mercado Pago las notificaciones de pagos hacia la URL HTTPS pública de `WEBHOOK_URL`. Emplea credenciales y secreto de webhook del mismo entorno.
4. Con Java 21 y Maven, ejecuta `mvn spring-boot:run` desde la raíz. El POM fija el SDK solicitado 3.8.0. Mientras ese artefacto esté ausente en Maven Central, usa `mvn -Dmercadopago.version=3.7.0 spring-boot:run` para ejecutar con la versión verificada.
5. En `frontend`, ejecuta `npm ci` y `npm run dev`. La interfaz usa el proxy de Vite para acceder a la API. Para despliegue configura `VITE_API_URL`, `VITE_GOOGLE_URL`, `VITE_CONTACT_EMAIL` y las rutas de fallback del servidor estático hacia `index.html`. El backend admite el origen definido en `FRONTEND_URL`.
6. Para habilitar al primer administrador, registra una cuenta propia y, desde una sesión administrativa de MySQL, ejecuta `UPDATE users SET role='ADMIN' WHERE email='tu-correo-verificado' AND role='CLIENT';`. Vuelve a ingresar. Crea las cuentas profesionales desde Administración. El barbero de muestra carece de credenciales de acceso.

Swagger UI está en `/swagger-ui/index.html`. Para una compilación de producción ejecuta `mvn package` y, dentro de `frontend`, `npm run build`.

## Reglas implementadas

Las citas comienzan cada 15 minutos entre las 09:00 y las 19:00 y su duración depende del servicio. La reserva bloquea la fila del barbero durante la comprobación del intervalo y la creación de la preferencia. El cliente puede reabrir Checkout desde Mis reservas. Una cita pendiente admite cancelación hasta su inicio y una confirmada requiere más de 24 horas de antelación.

El pago aprobado se contabiliza una vez por reserva. Las notificaciones posteriores a la cancelación conservan el estado cancelado. La devolución de pagos por cancelación requiere gestión manual en Mercado Pago. Las reservas pendientes se mantienen hasta pago o cancelación.

## Docker local

Ejecuta `docker compose up --build -d` desde la raíz y abre http://localhost:5173. El contenedor web sirve React y reenvía las solicitudes de la API y OAuth. MySQL conserva los datos en el volumen `barberia_mysql_data`. Para detener los servicios ejecuta `docker compose down`.

Compose lee el archivo `.env` de la raíz y adapta la URL JDBC a la red interna. La imagen usa Java 21 y el SDK de Mercado Pago 3.7.0. Puedes cambiar la versión de compilación con `MP_SDK_VERSION`. Para Google en Docker registra `http://localhost:5173/login/oauth2/code/google`. Completa las credenciales externas y la URL HTTPS del webhook para habilitar las integraciones.
