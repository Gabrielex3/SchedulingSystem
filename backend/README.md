# Barbería System

API Java 21 y aplicación React para atención y reservas en hora de Santiago. Los importes están expresados en pesos chilenos.

## Desarrollo local

1. Crea la base `barberia` en MySQL 8.4 y concede al usuario de la aplicación permisos sobre esa base para ejecutar las migraciones.
2. Copia las variables de `backend/.env.example` a `backend/.env`. Para `JWT_SECRET`, genera una clave con `openssl rand -base64 32`. Define `INITIAL_ADMIN_PASSWORD` con una contraseña única de 10 a 72 caracteres para el administrador inicial `Fernando Perez` (`fernandoperez@gmail.com`); se almacena como hash y no se reemplaza en reinicios posteriores. Configura las credenciales de tu aplicación de Google y de Mercado Pago. Si ejecutas el backend directamente en el puerto 8080, configura `GOOGLE_REDIRECT_URI=http://localhost:8080/login/oauth2/code/google` y registra esa URI en el cliente web de Google.
3. Configura en Mercado Pago las notificaciones de pagos hacia la URL HTTPS pública de `WEBHOOK_URL`. Emplea credenciales y secreto de webhook del mismo entorno.
4. Con Java 21 y Maven, ejecuta `mvn spring-boot:run` desde la raíz. El POM fija el SDK solicitado 3.8.0. Mientras ese artefacto esté ausente en Maven Central, usa `mvn -Dmercadopago.version=3.7.0 spring-boot:run` para ejecutar con la versión verificada.
5. En `frontend`, ejecuta `npm ci` y `npm run dev`. En desarrollo, la interfaz usa `http://localhost:8080/api` por defecto. Si defines `VITE_API_URL`, el botón de Google usa el mismo origen. `VITE_GOOGLE_URL` permite indicar explícitamente el endpoint OAuth en ese origen. El backend admite el origen de `FRONTEND_URL` para CORS y redirige allí a los usuarios después del login.
6. Flyway crea los servicios iniciales, tres perfiles de barbero, tres cuentas de cliente, tres artículos, la descripción de Nosotros y la cuenta administradora inicial. El administrador debe iniciar sesión con el correo indicado y la contraseña definida en `INITIAL_ADMIN_PASSWORD`. Para asignar una contraseña inicial a las cuentas de muestra, configura `INITIAL_SAMPLE_PASSWORD` antes del primer inicio; la aplicación solo la guarda si la cuenta aún no tiene contraseña. Usa esta opción únicamente en desarrollo, no compartas una contraseña común entre usuarios reales.
7. Configura Gmail API para habilitar los correos de recuperación y reserva. El remitente y las credenciales de envío se configuran con `MAIL_FROM`, `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET` y `GMAIL_REFRESH_TOKEN`.

Swagger UI está en `/swagger-ui/index.html`. Para una compilación de producción ejecuta `mvn package` y, dentro de `frontend`, `npm run build`.

## Reglas implementadas

Las citas comienzan cada 15 minutos entre las 09:00 y las 19:00 y su duración depende del servicio. La reserva bloquea la fila del barbero durante la comprobación del intervalo y la creación de la preferencia. El cliente puede reabrir Checkout desde Mis reservas. Una cita pendiente admite cancelación hasta su inicio y una confirmada requiere más de 24 horas de antelación.

El pago aprobado se contabiliza una vez por reserva. Las notificaciones posteriores a la cancelación conservan el estado cancelado. La devolución de pagos por cancelación requiere gestión manual en Mercado Pago. Las reservas pendientes se mantienen hasta pago o cancelación.

La recuperación de contraseña envía un código de seis dígitos únicamente al correo registrado de la cuenta; el código vence a los dos minutos, se puede usar una sola vez y permite hasta cinco intentos. Para recuperar un correo olvidado, el nombre y teléfono deben coincidir con una cuenta activa y el código se envía al correo asociado a esa cuenta. Solicitar un código nuevo invalida el anterior. El envío requiere un proveedor de correo configurado.

## Docker local

Desde `backend`, copia `.env.example` a `.env.docker.local` y añade `BARBERIA_ENV_FILE=.env.docker.local` al archivo. Genera valores locales para `DB_PASSWORD`, `JWT_SECRET` e `INITIAL_ADMIN_PASSWORD`. Puedes usar `WEBHOOK_URL=https://example.invalid/api/payments/webhook` y dejar vacías las credenciales externas para revisar la aplicación sin activar pagos ni envío de correo externo.

```sh
docker compose -p barberia-gabriel --env-file .env.docker.local -f compose.yaml -f compose.local.yaml --profile local-db up --build -d
```

Abre [http://localhost:5173](http://localhost:5173). Nginx sirve React y reenvía la API y OAuth. El archivo `compose.local.yaml` conecta el backend con su MySQL local, que conserva los datos en un volumen de Docker. Para detener los servicios, ejecuta el mismo comando con `down` en lugar de `up --build -d`.

Para probar Checkout Pro en Docker, usa el Access Token del entorno **Prueba** en `MP_ACCESS_TOKEN`. Para probar el retorno automático y las notificaciones en Docker, inicia `webhook-gateway` y `webhook-tunnel` con el perfil `webhook`. Toma la URL HTTPS de los logs del túnel y configura en `.env.docker.local` `MP_RETURN_URL=<url>/checkout/return`, `WEBHOOK_URL=<url>/api/payments/webhook` y el secreto de la integración en `MP_WEBHOOK_SECRET`. Recrea la API y genera un checkout nuevo. El túnel solo publica esas dos rutas y el retorno lleva al navegador a localhost. Si Cloudflare asigna otra URL al reiniciar el túnel, actualiza las dos variables antes de generar otro checkout. Railway usa directamente su URL HTTPS como retorno cuando `MP_RETURN_URL` está vacío.

Para enviar desde Gmail en Docker, conserva `MAIL_FROM` y configura las variables `GMAIL_*` en `.env.docker.local`. Gmail se envía por HTTPS en el puerto 443.

Para probar Google en Docker, configura las credenciales OAuth en `.env.docker.local` y registra `http://localhost:5173/login/oauth2/code/google` en Google Cloud. Abre la app con `localhost` para iniciar y terminar el flujo en el mismo host.

## Railway

- **Gmail.** Habilita Gmail API en Google Cloud. Autoriza el permiso `https://www.googleapis.com/auth/gmail.send` con acceso sin conexión desde la cuenta remitente. Configura `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN` y `MAIL_FROM` en el backend. El remitente debe ser esa cuenta o un alias autorizado. El backend envía por HTTPS en el puerto 443. Las variables secretas se configuran en Railway y no se obtienen de GitHub.
- **Google.** Define `FRONTEND_URL` con el origen HTTPS del frontend, sin barra final. Si Nginx enruta OAuth en ese mismo dominio, la URI de retorno predeterminada es `https://<dominio-frontend>/login/oauth2/code/google`. Si el navegador llama directamente al backend, define `GOOGLE_REDIRECT_URI` con `https://<dominio-backend>/login/oauth2/code/google`. Registra la URI exacta en las URI de redireccionamiento autorizadas del cliente web de Google. La página a la que se envía al usuario tras procesar la respuesta de Google es `/auth/callback` en el frontend.

### URLs por entorno

| Entorno | Aplicación | URI autorizada para iniciar sesión con Google |
| --- | --- | --- |
| Docker local | `http://localhost:5173` | `http://localhost:5173/login/oauth2/code/google` |
| Railway | `https://adventurous-charm-production-aa335ae6.up.railway.app` | `https://adventurous-charm-production-aa335ae6.up.railway.app/login/oauth2/code/google` |

Las dos URI se registran en el cliente OAuth de inicio de sesión de Barberia Google Login. El backend de Railway usa el origen público de la tabla para `FRONTEND_URL` y puede definir explícitamente `GOOGLE_REDIRECT_URI` con la URI de esa fila. Si cambia el dominio en Railway, actualiza ambas variables y la URI autorizada en Google Cloud.

El cliente OAuth de envío de Gmail es independiente. Solo la cuenta de la barbería autoriza `gmail.send`. Los destinatarios pueden usar cualquier proveedor de correo. La URI `http://localhost:8769/oauth2/callback` solo se utiliza al generar la credencial del remitente. Después, Docker y Railway envían por HTTPS con `MAIL_FROM` y las variables `GMAIL_*` de su backend, aunque esa URI local no esté disponible.
