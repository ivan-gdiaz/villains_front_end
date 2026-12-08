# Del login al expediente: guía de lectura

## 1. Empieza por App.jsx

`App` contiene tres ideas: estado de sesión, verificación inicial del token y rutas. Cada página recibe lo necesario mediante props. La API decide si el token es válido; ocultar una página no sustituye esa comprobación.

```text
App
├── AuthPage → Brand + Portrait + Field + Input + Button
└── AppLayout → navegación + Outlet
    ├── ArchivePage
    │   ├── VillainCard → Card + Portrait + ThreatBadge + Button
    │   ├── VillainForm → Field + Input + Button
    │   └── VillainDetail → VillainForm + confirmación de borrado
    ├── LairsPage
    │   └── LairList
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

`villain` es un objeto normal: `{ _id, name, alias, evilLevel, created }`. No es una clase especial de React. La `key` identifica la tarjeta; no llega como prop al hijo.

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
