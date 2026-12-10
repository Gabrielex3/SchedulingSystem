# Barbería System

API Java 21 y aplicación React para atención y reservas en hora de Santiago. Los importes están expresados en pesos chilenos.

## Desarrollo local

1. Crea la base `barberia` en MySQL 8.4 y concede al usuario de la aplicación permisos sobre esa base para ejecutar las migraciones.
2. Copia las variables de `backend/.env.example` a `backend/.env`. Para `JWT_SECRET`, genera una clave con `openssl rand -base64 32`. Define `INITIAL_ADMIN_PASSWORD` con una contraseña única de 10 a 72 caracteres para el administrador inicial `Fernando Perez` (`fernandoperez@gmail.com`); se almacena como hash y no se reemplaza en reinicios posteriores. Configura las credenciales de tu aplicación de Google y de Mercado Pago. En Google registra la URI de retorno del backend `http://localhost:8080/login/oauth2/code/google`. Para desarrollo local configura `VITE_GOOGLE_URL=http://localhost:8080/oauth2/authorization/google` en `frontend/.env.local`.
3. Configura en Mercado Pago las notificaciones de pagos hacia la URL HTTPS pública de `WEBHOOK_URL`. Emplea credenciales y secreto de webhook del mismo entorno.
4. Con Java 21 y Maven, ejecuta `mvn spring-boot:run` desde la raíz. El POM fija el SDK solicitado 3.8.0. Mientras ese artefacto esté ausente en Maven Central, usa `mvn -Dmercadopago.version=3.7.0 spring-boot:run` para ejecutar con la versión verificada.
5. En `frontend`, ejecuta `npm ci` y `npm run dev`. La interfaz usa el proxy de Vite para acceder a la API. Para despliegue configura `VITE_API_URL`, `VITE_GOOGLE_URL`, `VITE_CONTACT_EMAIL` y las rutas de fallback del servidor estático hacia `index.html`. El backend admite el origen definido en `FRONTEND_URL`.
6. Flyway crea los servicios iniciales, tres perfiles de barbero, tres cuentas de cliente, tres artículos, la descripción de Nosotros y la cuenta administradora inicial. El administrador debe iniciar sesión con el correo indicado y la contraseña definida en `INITIAL_ADMIN_PASSWORD`. Para asignar una contraseña inicial a las cuentas de muestra, configura `INITIAL_SAMPLE_PASSWORD` antes del primer inicio; la aplicación solo la guarda si la cuenta aún no tiene contraseña. Usa esta opción únicamente en desarrollo, no compartas una contraseña común entre usuarios reales.
7. Para habilitar recuperación de cuenta, configura `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` y `MAIL_FROM` en `backend/.env` con credenciales SMTP del proveedor. Para SMTP con STARTTLS usa `MAIL_STARTTLS=true` y `MAIL_SSL=false` (puerto habitual 587); para SSL directo usa `MAIL_STARTTLS=false` y `MAIL_SSL=true` (puerto habitual 465). No uses las credenciales OAuth de Google como contraseña SMTP. Sin SMTP válido el formulario responderá que el servicio de correo no está disponible.

Swagger UI está en `/swagger-ui/index.html`. Para una compilación de producción ejecuta `mvn package` y, dentro de `frontend`, `npm run build`.

## Reglas implementadas

Las citas comienzan cada 15 minutos entre las 09:00 y las 19:00 y su duración depende del servicio. La reserva bloquea la fila del barbero durante la comprobación del intervalo y la creación de la preferencia. El cliente puede reabrir Checkout desde Mis reservas. Una cita pendiente admite cancelación hasta su inicio y una confirmada requiere más de 24 horas de antelación.

El pago aprobado se contabiliza una vez por reserva. Las notificaciones posteriores a la cancelación conservan el estado cancelado. La devolución de pagos por cancelación requiere gestión manual en Mercado Pago. Las reservas pendientes se mantienen hasta pago o cancelación.

La recuperación de contraseña envía un código de seis dígitos únicamente al correo registrado de la cuenta; el código vence a los dos minutos, se puede usar una sola vez y permite hasta cinco intentos. Para recuperar un correo olvidado, el nombre y teléfono deben coincidir con una cuenta activa y el código se envía al correo asociado a esa cuenta. Solicitar un código nuevo invalida el anterior. Se requiere SMTP válido.

## Docker local

Ejecuta `docker compose up --build -d` desde la raíz y abre http://localhost:5173. El contenedor web sirve React y reenvía las solicitudes de la API y OAuth. MySQL conserva los datos en el volumen `barberia_mysql_data`. Para detener los servicios ejecuta `docker compose down`.

Compose lee el archivo `.env` de la raíz y adapta la URL JDBC a la red interna. La imagen usa Java 21 y el SDK de Mercado Pago 3.7.0. Puedes cambiar la versión de compilación con `MP_SDK_VERSION`. Para Google en Docker registra `http://localhost:5173/login/oauth2/code/google`. Completa las credenciales externas y la URL HTTPS del webhook para habilitar las integraciones.
