# Publicar el frontend en Render

El frontend usa el backend existente de `supervillain-api-jwt`. Este repositorio no crea otro sistema de autenticación ni otra base de datos.

## Preparar el backend

1. Despliega la API JWT siguiendo su propia guía y configura Atlas allí.
2. Comprueba que `/health` devuelve 200.
3. Conserva el origen de la API, por ejemplo `https://tu-api-jwt.onrender.com`.

## Crear el servicio del frontend

1. En Render, crea un Blueprint desde `ivan-gdiaz/villains_front_end`, rama `main`.
2. Revisa `render.yaml`: Web Service de Node, build `npm ci && npm run build`, inicio `npm start`.
3. Introduce `VITE_APIURI=https://tu-api-jwt.onrender.com`, sin `/api` y sin credenciales.
4. Conserva `VITE_PUBLIC_URL=/`.
5. Despliega. Abre la URL del frontend, crea una cuenta e inicia sesión.
6. Crea un expediente y recarga para comprobar que se ha guardado en la base de la API.
7. Abre `/guaridas` directamente y recarga. Debe cargar la página, no devolver 404.

El plan incluido en el YAML puede tener límites y suspensión por inactividad. Comprueba las condiciones de tu cuenta antes de confirmar el servicio. No se han creado servicios de pago automáticamente.

## Por qué existe server.js

Vite solo hace de proxy en desarrollo o preview. Un hosting de archivos estáticos no ejecuta su proxy. `server.js` sirve el build y reenvía exclusivamente `/api` al origen configurado. No almacena datos de negocio, no firma tokens y no conecta con MongoDB.

El proxy conserva `/api` en la URL y el encabezado Authorization. Su destino es fijo, definido por el operador en `VITE_APIURI`; no lo decide el visitante. Los errores de conexión se traducen a 502 con un mensaje JSON legible. `/health` comprueba el servicio del frontend, no el estado de la base del backend.

## Variables

| Variable          | Dónde                         | Ejemplo                                       |
| ----------------- | ----------------------------- | --------------------------------------------- |
| `VITE_APIURI`     | Frontend (Vite o server.js)   | `https://tu-api-jwt.onrender.com`             |
| `VITE_PUBLIC_URL` | Build y servidor del frontend | `/`                                           |
| `PORT`            | Frontend Node                 | Render lo proporciona; local por defecto 4173 |
| `MONGODB_URI`     | Solo backend                  | URI privada de Atlas o MongoDB local          |
| `TOKEN_SECRET`    | Solo backend                  | Secreto aleatorio                             |

Para servir bajo `/villains/`, usa ese mismo valor de `VITE_PUBLIC_URL` durante el build y al arrancar. Las peticiones del proxy siguen en `/api` en la raíz del origen.

## Diagnóstico

- **502 o “La central no responde”**: comprueba la URL del backend y que esté arrancado. Espera si el servicio está despertando.
- **Credenciales incorrectas**: usa una cuenta creada en esta API JWT. Una cuenta Google o del ejemplo de películas no es una cuenta de este sistema.
- **401**: el token ha caducado o no es válido. Vuelve a iniciar sesión.
- **429**: la API limita intentos de autenticación. Espera el tiempo indicado. El proxy agrupa peticiones en la instancia del frontend; para una clase numerosa conviene revisar el limitador y los proxies de confianza del backend antes de usarlo con todo el grupo.
- **5000 ocupado en macOS**: usa 3000 en el backend y en `VITE_APIURI`.
- **404 tras recargar**: usa el Web Service con `server.js`, no una publicación estática sin reglas de reescritura/proxy.
- **Base vacía**: crea un expediente o ejecuta el seed del backend. El frontend no inserta datos de ejemplo automáticamente.
