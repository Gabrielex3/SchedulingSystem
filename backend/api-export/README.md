# Conectar otro frontend a Barbería System

Importa `openapi.json` en Postman, Insomnia o un generador OpenAPI. Incluye las 21 operaciones REST. Para llamar desde el navegador, copia `barberia.mjs` a tu proyecto. Es un módulo JavaScript sin dependencias.

```js
import { createBarberia } from './barberia.mjs';

const api = createBarberia({
  baseURL: 'http://127.0.0.1:5173/api',
  getToken: () => sessionStorage.getItem('jwt'),
});

// Usa los valores del formulario de ingreso.
export async function ingresar(email, password) {
  const { token } = await api.auth.login({ email, password });
  sessionStorage.setItem('jwt', token);
  return api.me.get();
}

export async function cargarPanelAdmin() {
  return api.admin.metrics();
}
```

Los errores HTTP exponen `error.status` y `error.data`. Para cerrar sesión elimina `jwt` de sessionStorage. Tras iniciar sesión con Google mediante `api.auth.googleURL`, recibe el JWT en el fragmento de `/acceso#token=...`, guárdalo y elimina el fragmento con `history.replaceState`.

Si sirves el frontend en otro puerto, por ejemplo `http://localhost:3000`, configura ese origen exacto como `FRONTEND_URL` en el entorno **del backend** y aplica el cambio con `docker compose up -d api`. Esta variable también determina el destino de retorno de OAuth. Para otro dispositivo o un despliegue remoto, usa como base la dirección accesible del backend.

Para pagar, crea la reserva con `api.client.book({ barberId, serviceId, start })` y navega a `checkoutUrl`. Usar como `start` el valor devuelto por `api.catalog.slots({ barber, service, date })` conserva la hora local. Mercado Pago envía la confirmación directamente al webhook del backend. Las credenciales de pago y el secreto de firma pertenecen al entorno del servidor.
