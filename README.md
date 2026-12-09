# VillainLair · El archivo del mal

Un frontend docente con estética de cómic de villanos: rojo sangre, tinta, tramas de imprenta y expedientes. React **con JSX**, componentes **shadcn/ui**, React Router y la [API simplificada de villanos con JWT](https://github.com/ivan-gdiaz/supervillain-api-jwt).

Empieza en una pantalla de login. Los datos se leen y guardan en MongoDB **a través de la API real**. No utiliza datos simulados en la aplicación, credenciales de MongoDB en el navegador ni el backend de películas.

![Archivo actual con 50 villanos y sus retratos ilustrados](docs/images/catalogo.png)

Captura de la aplicación conectada al backend JWT con el catálogo de ejemplo: **50 villanos y 150 guaridas**, de una a cinco por villano. Los retratos se recuperan mediante las URL guardadas en MongoDB.

## Qué puedes hacer

- Registrarte, iniciar sesión con usuario y contraseña y cerrar sesión.
- Comparar el nivel de maldad de todos los villanos en una gráfica de barras shadcn, con nombres, miniaturas y desplazamiento horizontal.
- Buscar villanos por nombre o alias y ordenarlos por nombre o nivel de maldad.
- Abrir un expediente, crear, editar y eliminar villanos, incluida la URL de su retrato. El borrado exige confirmación y explica su efecto en cascada.
- Consultar, crear y editar guaridas de un villano, situarlas en un mapa e inspeccionar sus esbirros y máquinas.
- Ver tu acreditación con los datos del perfil autenticado.
- Navegar entre archivo, guaridas y perfil sin recargar la página. También funcionan los enlaces directos y la recarga de las rutas.

Los retratos del catálogo son ilustraciones de robots libres de Bottts: la API devuelve su URL almacenada en MongoDB. Si una imagen falta o falla, se muestra la ilustración geométrica local. Los contadores, nombres, niveles y ubicaciones proceden del servidor. El medidor de las tarjetas se satura en 10.000; el nivel numérico conserva el valor real. La gráfica amplía su eje si algún nivel supera 10.000 y siempre muestra todos los villanos, aunque filtres las tarjetas. La categoría de amenaza es una clasificación del frontend, no un permiso de acceso.

## Puesta en marcha

Necesitas Node.js 24 LTS y el backend `supervillain-api-jwt` (la versión de usuario/contraseña, no la variante Google OAuth).

### 1. Arranca la API

Si todavía no la tienes:

```bash
git clone https://github.com/ivan-gdiaz/supervillain-api-jwt.git
cd supervillain-api-jwt
npm ci
cp .env.example .env
```

Configura **en el `.env` del backend** tu `MONGODB_URI`, un `TOKEN_SECRET` aleatorio y `PORT=3000`. Puedes usar Atlas o MongoDB local. Sigue su [guía de despliegue](https://github.com/ivan-gdiaz/supervillain-api-jwt/blob/main/docs/DESPLIEGUE.md). No reutilices credenciales publicadas en ejemplos.

```bash
# Opcional: carga 50 villanos, 150 guaridas, 300 esbirros y 150 máquinas.
# Solo inserta si las colecciones de negocio están vacías.
npm run seed
npm run start:local
```

El seed no crea usuarios. Si ya hay datos, los conserva; consulta [cómo reemplazar el catálogo de prácticas](#imágenes-y-catálogo-ampliado) al final del documento.

### 2. Arranca este frontend en otra terminal

```bash
git clone https://github.com/ivan-gdiaz/villains_front_end.git
cd villains_front_end
npm ci
cp .env.example .env
npm run dev
```

Abre la dirección que indica Vite (habitualmente `http://127.0.0.1:5173`). Pulsa **Crea tu cuenta**, regístrate y entra con ese usuario. No hay un usuario de demostración en la base real. El usuario visible en las capturas pertenece a una base temporal de pruebas.

![Pantalla de acceso con usuario y contraseña](docs/images/login.png)

```dotenv
VITE_APIURI=http://localhost:3000
VITE_PUBLIC_URL=/
```

`VITE_APIURI` es el **origen de la API**, sin `/api` al final. Si tu backend escucha en 5000, cambia esta variable a `http://localhost:5000` y reinicia Vite. En macOS, el puerto 5000 puede estar ocupado por AirPlay. El puerto 3000 coincide con el valor por defecto de nuestra API.

No se necesita `VITE_CLIENTID`: este proyecto autentica con usuario/contraseña y recibe un JWT de nuestra API. Las variables `VITE_*` nunca deben contener `TOKEN_SECRET`, una contraseña ni una URI de MongoDB.

### Cómo llega una petición a MongoDB

```text
Componente JSX → services/api.js → /api/villains
                                     ↓
                       proxy de Vite / server.js
                                     ↓
                       supervillain-api-jwt
                                     ↓
                           MongoDB (Atlas/local)
```

El navegador llama a su mismo origen y añade `Authorization: Bearer <JWT>`. Vite reenvía `/api` a `VITE_APIURI`; en producción lo hace `server.js`. No hace falta modificar CORS ni copiar el backend dentro de este repositorio.

## Código pensado para aprender

**Los componentes propios solo usan `useState` y `useEffect`.** No añadimos hooks personalizados, Context, Redux, `useMemo`, `useCallback`, `useRef` ni hooks de React Router a la lógica de la aplicación. Los componentes de terceros de `components/ui/`, incluido Chart de shadcn, utilizan sus propios mecanismos internos.

- `App` mantiene la sesión y la pasa mediante props.
- `ArchivePage` obtiene los villanos y compone la gráfica y las tarjetas.
- `VillainEvilChart` recibe el array completo por props. Compone `Card`, `ChartContainer`, `ChartTooltipContent` y las barras de Recharts; no añade estado ni efectos. Cada marca del eje compone `VillainPortrait` y el nombre, y una tabla accesible recoge los mismos valores.
- `<VillainCard villain={villain} onOpen={...} />` recibe un **objeto JavaScript** y un **handler**.
- `VillainForm` sirve tanto para crear como para editar según reciba o no `villain`; incluye `imageUrl`.
- `VillainPortrait` muestra la imagen recibida por props y utiliza un único `useState` para recurrir al retrato local si falla.
- `LairList` recibe un villano; `LairCard` recibe su guarida; `LairResources` consulta los recursos anidados.
- En los componentes sencillos, los efectos se ejecutan al montar (`[]`) o cuando cambian props (`token`, identificadores, `onExpired`). El mapa también observa su contenedor DOM. Se cancelan las lecturas al desmontar con `AbortController`.
- La navegación utiliza `BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink` y `Navigate`.
- Los formularios usan `useState`, `onChange`, `onSubmit` y validación HTML. No hay librerías de formularios.

Lee [la guía didáctica](docs/GUIA_COMPONENTES.md), con el árbol de componentes y el recorrido de una operación.

## Sesión y seguridad

La contraseña solo se envía al registro o al login. No se guarda en el navegador. El JWT se guarda en `sessionStorage` y en el estado de `App`; se valida mediante `GET /api/users/secure` al recargar. Un 401 en una operación protegida cierra la sesión y devuelve al login. Si la API está caída se muestra un error, sin confundirlo con una contraseña incorrecta.

`sessionStorage` es una elección sencilla para este ejemplo docente: es accesible desde JavaScript, por lo que un XSS podría leer el token. No se inserta HTML recibido de usuarios. Chart de shadcn genera sus estilos a partir de una configuración constante del código. En producción, sirve frontend y API por HTTPS. Cerrar sesión elimina la copia local del JWT; no revoca tokens ya emitidos.

La protección real está en la API. Su `GET /api/villains` sigue siendo público deliberadamente como ejercicio para el alumnado. El frontend envía igualmente el JWT, de modo que sigue funcionando cuando los estudiantes protejan ese endpoint. Todos los usuarios registrados comparten los expedientes: la API no implementa roles ni propiedad individual.

## Rutas y endpoints

| Ruta del frontend | Componentes / operaciones                                       |
| ----------------- | --------------------------------------------------------------- |
| `/login`          | Login y consulta del perfil                                     |
| `/registro`       | Registro de usuario                                             |
| `/archivo`        | Listado, búsqueda, detalle y CRUD de villanos                   |
| `/guaridas`       | Selección de villano, mapa, alta/edición y consulta de recursos |
| `/perfil`         | Perfil autenticado y salida                                     |

| Método             | Endpoint de la API                        | Uso                            |
| ------------------ | ----------------------------------------- | ------------------------------ |
| POST               | `/api/users`                              | Registro                       |
| POST               | `/api/users/signin`                       | Obtener JWT                    |
| GET                | `/api/users/secure`                       | Validar sesión y cargar perfil |
| GET / POST         | `/api/villains`                           | Listar / crear                 |
| GET / PUT / DELETE | `/api/villains/:id`                       | Detalle / editar / eliminar    |
| GET / POST         | `/api/villains/:id/lairs`                 | Listar / crear guaridas        |
| PUT                | `/api/villains/:id/lairs/:lairId`         | Editar guarida y coordenadas   |
| GET                | `/api/villains/:id/lairs/:lairId/minions` | Consultar esbirros             |
| GET                | `/api/villains/:id/lairs/:lairId/devices` | Consultar máquinas             |

## Despliegue

Consulta [DESPLIEGUE.md](docs/DESPLIEGUE.md). Se incluye `render.yaml` para un **Web Service de Node**, que sirve `dist/` y hace de proxy. No es un despliegue de archivos estáticos sin servidor.

```bash
npm run build
npm start
# http://localhost:4173
```

## Comprobaciones

```bash
npm run lint
npm run build
# Necesita ../supervillain-api-jwt con npm ci ejecutado:
npx playwright install chromium
npm test
```

Si la descarga del navegador falla y tienes Google Chrome instalado, puedes usar `PLAYWRIGHT_CHANNEL=chrome npm test`.

Las pruebas arrancan el **backend original** y un MongoDB temporal, sin cargar el `.env` del backend ni conectar con Atlas. Prueban el build de producción y el proxy, registro/login, CRUD persistente, navegación, datos anidados, errores, 401 y móvil. También comprueban marcadores y edición del mapa, persistencia de coordenadas, URL de retratos, formato cuadrado y respaldo ante imágenes que no cargan. La gráfica se verifica con 50 villanos, niveles cero y superiores a 10.000, nombres repetidos, filtros, cambios del CRUD y desplazamiento móvil. Los puertos 5105 y 4175 deben estar libres. Puedes indicar otra ubicación del backend con `API_BACKEND_PATH`.

En GitHub Actions se obtiene una revisión concreta del backend para que las pruebas sean reproducibles. Algunos fallos de red, expiración y respuestas del proveedor de imágenes se simulan de manera controlada; los flujos principales usan la API y MongoDB reales.

## Referencias

Inspirado en la composición de [proyectoFront](https://github.com/ivan-gdiaz/proyectoFront), adaptada a villanos. UI generada con la CLI oficial de [shadcn/ui](https://ui.shadcn.com/docs), primitivas Radix, iconos Lucide y estilos Tailwind/CSS. Tipografías Manrope y Barlow Condensed incluidas localmente; no se consulta Google Fonts.

## Mapa de guaridas / mazmorras

![Mapa de guaridas](docs/images/mapa.png)

**Si vienes de una versión anterior, actualiza también el backend** (`git pull` en `supervillain-api-jwt` y reinicia/redespliega la API). Debe admitir `Villain.imageUrl` y las coordenadas `Lair.latitude`/`Lair.longitude`. No necesitas borrar datos ni ejecutar un seed destructivo.

- `LairMap.jsx` es el único componente avanzado: integra **Leaflet 1.9.4**, marcadores, popups, encuadre automático y adaptación al tamaño disponible. Sigue utilizando solo `useState` y `useEffect`.
- `LairForm` es un formulario convencional con dos inputs numéricos más. Permite crear, editar o quitar las coordenadas.
- En MongoDB, cada documento `Lair` guarda `latitude` y `longitude`, en grados decimales. Se valida tanto en la interfaz como en el modelo: latitud −90…90, longitud −180…180, siempre la pareja completa o ambos valores `null`.
- Las guaridas antiguas se conservan. Se muestran como **Sin coordenadas** y no tienen marcador hasta que las edites. `(0, 0)` es una ubicación válida y no se confunde con un valor vacío.
- El mapa corresponde al villano seleccionado. Haz clic (o pulsa Intro) en un marcador para abrir su ficha y editar la ubicación. Los mismos datos están disponibles en las tarjetas bajo el mapa.
- No se geocodifican nombres automáticamente: «La Luna» o un nombre ficticio no se convierten en coordenadas terrestres inventadas.
- La cartografía la proporciona [OpenStreetMap](https://www.openstreetmap.org/copyright), con atribución visible y sin clave API. Requiere Internet; si falla, las fichas y los marcadores siguen funcionando. No se envía el JWT al proveedor de mapas. Las zonas polares se representan con las limitaciones de la proyección Web Mercator.

El PUT `/api/villains/:id/lairs/:lairId` actualiza la guarida y sus coordenadas. El frontend sigue usando el mismo backend JWT y la misma colección; la variante Google OAuth no interviene.

## Imágenes y catálogo ampliado

El backend JWT incluye un seed de **50 villanos y 150 guaridas** (de una a cinco por villano), con 300 esbirros y 150 máquinas. Sus coordenadas sitúan las guaridas ficticias en **150 ciudades de 73 países**, a partir de GeoNames. Cada guarida tiene dos esbirros y una máquina.

Cada villano devuelve `imageUrl` desde MongoDB. `VillainPortrait.jsx` recibe el objeto `villain` por props y usa un único `useState` para mostrar el retrato SVG local cuando falle la imagen externa. El formulario permite guardar o quitar una URL HTTPS. Tarjetas y detalle presentan el mismo marco cuadrado; las imágenes del seed son 512 × 512.

Los retratos del seed son robots ilustrados [Bottts de Pablo Stanley, servidos por DiceBear](https://www.dicebear.com/styles/bottts/), con permiso de uso personal y comercial. Son representaciones simbólicas, no imágenes oficiales de los personajes. [Procedencia, licencia y coordenadas](https://github.com/ivan-gdiaz/supervillain-api-jwt/blob/main/scripts/data/README.md).

Actualiza y reinicia ambos proyectos. En el backend, `npm run seed` carga una base vacía y conserva una base que ya contenga datos. Para reemplazar deliberadamente los datos de negocio de tu base de prácticas por el nuevo catálogo, usa `npm run seed -- --force` (borra villanos, guaridas, esbirros y máquinas; conserva usuarios). No hace falta configurar claves para las imágenes ni incluirlas en el `.env`.
