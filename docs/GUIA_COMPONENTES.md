# Del login al expediente: guía de lectura

## 1. Empieza por App.jsx

`App` contiene tres ideas: estado de sesión, verificación inicial del token y rutas. Cada página recibe lo necesario mediante props. La API decide si el token es válido; ocultar una página no sustituye esa comprobación.

```text
App
├── AuthPage → Brand + Portrait + Field + Input + Button
└── AppLayout → navegación + Outlet
    ├── ArchivePage
    │   ├── VillainEvilChart → Card + Chart + VillainPortrait
    │   ├── VillainCard → Card + VillainPortrait + ThreatBadge + Button
    │   ├── VillainForm → Field + Input + Button
    │   └── VillainDetail → VillainForm + confirmación de borrado
    ├── LairsPage
    │   └── LairList
    │       ├── LairMap (único componente avanzado)
    │       ├── LairForm
    │       └── LairCard
    │           └── LairResources
    └── ProfilePage → Card + Badge + Button
```

`components/ui/` contiene los componentes de terceros de shadcn, en JSX. `components/villains/`, `components/lairs/`, `components/shared/` y `components/layout/` contienen nuestros componentes. `pages/` compone las pantallas. `services/api.js` concentra las peticiones HTTP.

## 2. El padre pasa un objeto al hijo

En `ArchivePage`, un `map` transforma el array de la API en tarjetas:

```jsx
villains.map((villain) => (
  <VillainCard
    key={villain._id}
    villain={villain}
    onOpen={(selected) => setDialog({ mode: 'detail', villain: selected })}
  />
))
```

`villain` es un objeto normal: `{ _id, name, alias, evilLevel, imageUrl, created }`. No es una clase especial de React. La `key` identifica la tarjeta; no llega como prop al hijo.

## 3. El hijo avisa al padre

En `VillainCard`:

```jsx
<Button onClick={() => onOpen(villain)}>Abrir expediente</Button>
```

El hijo llama a la función que recibió. El padre actualiza su estado y abre un `Dialog`. No necesita un bus de eventos ni un contexto global.

## 4. useState representa lo que cambia

Un campo controlado vincula el valor con el estado:

```jsx
const [values, setValues] = useState({ name: '', alias: '', evilLevel: 1000 })

function handleChange(event) {
  setValues({ ...values, [event.target.name]: event.target.value })
}
```

La propagación `...values` conserva el resto del objeto. `name` identifica el campo a sustituir. El formulario convierte `evilLevel` a número antes de enviarlo porque un input devuelve texto.

## 5. useEffect carga datos de la API

```jsx
useEffect(() => {
  const controller = new AbortController()
  getVillains(token, controller.signal)
    .then(({ data }) => setVillains(data))
    .catch((error) => reportError(error, setError, onExpired))
  return () => controller.abort()
}, [token, onExpired])
```

Se ejecuta al montar y si cambian esas props. Al abandonar la pantalla se cancela la petición pendiente. `App` usa `[]` para comprobar una vez la sesión al montar. En desarrollo `StrictMode` puede montar, limpiar y volver a ejecutar el efecto para detectar problemas; la cancelación permite hacerlo sin aplicar respuestas obsoletas.

Los clics y los envíos de formularios hacen las escrituras. No usamos un efecto para crear o borrar registros. La búsqueda y la ordenación se calculan directamente con `filter` y `sort`, sin `useMemo`.

## 6. El servicio HTTP oculta detalles repetidos

```jsx
const { data } = await createVillain(values, token)
onSaved(data)
```

`api.js` envía JSON y añade el Bearer. La respuesta del servidor contiene el objeto guardado, incluido el `_id`. El padre incorpora ese objeto al array con `setVillains`; no inventa un identificador local.

Hay dos formatos en esta API: el listado y las escrituras suelen devolver `{ data: ... }`, mientras el detalle de villano devuelve el objeto directamente. Las funciones y componentes respetan ambos contratos.

## 7. Navega con componentes

`Link` cambia de pantalla y `NavLink` marca el enlace activo. `Outlet` es el hueco de la página dentro del diseño común. `Navigate` redirige al login cuando falta la sesión. No se necesita `useNavigate`, `useParams` ni `useLocation`.

Las rutas de esta versión son estáticas. El detalle se abre en un diálogo pasando el villano por props. En la sección de guaridas se elige un villano con un select. Así la navegación es real y el código se mantiene sencillo. Los diálogos tienen título, descripción y gestión de foco proporcionada por Radix.

## 8. Sigue una operación completa

1. El usuario escribe en `VillainForm`.
2. `onSubmit` impide la recarga y valida los campos.
3. El formulario llama a `createVillain` o `updateVillain`.
4. El servicio añade el JWT y envía la petición.
5. El proxy conserva la ruta `/api/...` y la reenvía al backend.
6. El backend verifica el JWT, valida con Mongoose y guarda en MongoDB.
7. La respuesta llega a `onSaved` y el padre actualiza el array.
8. React vuelve a representar las tarjetas con los nuevos datos.

Para seguirlo, abre la pestaña Network del navegador. Observa URL, método, código de estado y cuerpo; no compartas capturas que incluyan el Bearer.

## 9. La única excepción de complejidad: LairMap

`LairMap` recibe el array `lairs` y el handler `onEdit`. El resto de componentes no importa Leaflet ni conoce cómo se dibuja un mapa.

1. Un callback de ref, `ref={setContainer}`, entrega el elemento DOM al estado. No usamos `useRef` ni un hook personalizado.
2. El efecto se ejecuta cuando existe el contenedor o cambia el array recibido. Crea el mapa, encuadra las posiciones y añade la cartografía y los marcadores.
3. Cada marcador está vinculado a un objeto `lair`. Un clic actualiza `selectedId`, y el detalle se representa con JSX.
4. El botón de edición llama a `onEdit(selected)`. El padre abre `LairForm`, que hace un PUT y devuelve la guarida guardada mediante `onSaved`.
5. Al cambiar las guaridas, se reconstruye el mapa con los valores persistidos. Cambiar solo el marcador seleccionado no lo reconstruye.
6. `ResizeObserver` adapta el tamaño. La limpieza del efecto desconecta el observador y destruye el mapa con sus listeners, incluso al navegar o en StrictMode.

Es una integración imperativa con una librería externa: por eso se mantiene aislada. El resto sigue componiendo componentes y pasando objetos/funciones por props. Los nombres de las guaridas se añaden a los popups mediante `textContent`, nunca interpolando HTML del usuario.

El esquema Mongoose del backend incorpora la pareja opcional `latitude`/`longitude`. Los campos vacíos del formulario se convierten explícitamente en `null`; el cero se conserva. No se crea una nueva base ni se migran datos antiguos a ubicaciones supuestas.

## Retratos recibidos de la API

`VillainPortrait` recibe `villain` y muestra `<img src={villain.imageUrl}>`. La URL está guardada en MongoDB; el navegador descarga la imagen al servidor indicado. `width`, `height` y CSS mantienen el formato cuadrado. `loading="lazy"` evita descargar las 50 imágenes de golpe.

Un único `useState` recuerda qué URL ha fallado mediante `onError`. En ese caso se compone el componente local `Portrait`. Si el usuario guarda otra URL, se vuelve a intentar con ella, sin hooks adicionales. `VillainForm` añade un input HTTPS y envía el campo `imageUrl` en el mismo objeto del POST/PUT.

## Gráfica de maldad: componer sin añadir hooks

`ArchivePage` pasa `<VillainEvilChart villains={villains} error={error} />` sobre el listado. La gráfica recibe el array completo, no el resultado de la búsqueda. Copia el array con `[...]` antes de ordenarlo por `evilLevel`, sin modificar las props.

`ChartContainer` y `ChartTooltipContent` son componentes de shadcn; `BarChart`, `Bar`, `XAxis` y `YAxis` son de Recharts. `dataKey="evilLevel"` determina la altura de cada barra. El eje parte de cero y amplía su máximo para conservar niveles superiores a 10.000.

`VillainAxisTick` recibe la posición de cada marca del eje y compone un `VillainPortrait` y el nombre. Usa `_id` para identificar al villano, por lo que dos nombres iguales no se confunden. El ancho mínimo reserva espacio por villano y un contenedor permite desplazarse horizontalmente, también con teclado. Hay una tabla con los mismos datos para lectores de pantalla.

No se hace otra petición ni se añade estado: cuando los handlers de alta, edición, borrado o actualización cambian `villains`, React vuelve a representar la gráfica. El componente propio no necesita hooks; la implementación de terceros de shadcn conserva sus mecanismos internos.
