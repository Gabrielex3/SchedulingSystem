# Casa Norte Barbería

Aplicación web para consultar servicios de barbería, reservar horas, pagar en línea y gestionar citas. Los clientes pueden revisar sus reservas, los barberos pueden consultar su agenda y los administradores pueden gestionar los servicios, el equipo y el contenido del sitio.

**Integrantes:** Alexis Rozas y Gabriel Cornejo.

## Tecnologías

- **Frontend:** React, Vite y Tailwind CSS.
- **Backend:** Java 21, Spring Boot y Spring Security.
- **Base de datos:** MySQL 8.4 con migraciones de Flyway.
- **Integraciones:** Mercado Pago Checkout Pro, Google OAuth y Gmail API.

## Ejecutar con Docker

Necesitas Docker y Docker Compose. Desde la raíz del repositorio, prepara el archivo de configuración local.

```bash
cd backend
cp .env.example .env.docker.local
```

En `.env.docker.local`, agrega `BARBERIA_ENV_FILE=.env.docker.local` y configura tus valores locales para `DB_PASSWORD`, `JWT_SECRET` e `INITIAL_ADMIN_PASSWORD`. Mantén las credenciales fuera del repositorio.

Levanta la aplicación desde `backend`.

```bash
docker compose -p casa-norte --env-file .env.docker.local \
  -f compose.yaml -f compose.local.yaml --profile local-db up --build -d
```

- [Aplicación local](http://localhost:5173)
- [Swagger UI local](http://localhost:5173/swagger-ui/index.html)

Para detener los servicios, usa el mismo comando reemplazando `up --build -d` por `down`.

## Enlaces

- [Aplicación en Railway](https://adventurous-charm-production-aa335ae6.up.railway.app)
- [Código del frontend](frontend/)
- [Código del backend](backend/)
- [Especificación OpenAPI](backend/api-export/openapi.json)
- [Configuración del backend e integraciones](backend/README.md)
