import { useState, useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPinned, Radio } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { hasCoordinates, formatCoordinates } from '@/lib/coordinates'

// Único componente avanzado: traduce objetos de la API a capas de Leaflet.
// El mapa y sus eventos viven dentro del efecto; no hay hooks personalizados.
export default function LairMap({ lairs, onEdit }) {
  const [container, setContainer] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [tileError, setTileError] = useState(false)
  const located = lairs.filter(hasCoordinates)
  const selected = lairs.find((lair) => lair._id === selectedId)

  useEffect(() => {
    if (!container) return
    const map = L.map(container, { scrollWheelZoom: false, minZoom: 1, maxZoom: 18 })
    const points = lairs.filter(hasCoordinates)
    if (points.length) {
      map.fitBounds(
        points.map((lair) => [lair.latitude, lair.longitude]),
        { padding: [45, 45], maxZoom: 8 },
      )
    } else map.setView([20, 0], 2)
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
      referrerPolicy: 'strict-origin-when-cross-origin',
    }).addTo(map)
    tiles.on('tileerror', () => setTileError(true))
    const icon = L.divIcon({
      className: 'dungeon-pin',
      html: '<span aria-hidden="true">✦</span>',
      iconSize: [32, 40],
      iconAnchor: [16, 40],
      popupAnchor: [0, -40],
    })
    for (const lair of points) {
      // Leaflet acepta HTML en popups. Usamos textContent para no interpretar
      // nombres y ubicaciones introducidos por usuarios como código HTML.
      const popup = document.createElement('div')
      const title = document.createElement('strong')
      title.textContent = lair.name
      const location = document.createElement('p')
      location.textContent = lair.location || 'Ubicación sin descripción'
      const coordinates = document.createElement('small')
      coordinates.textContent = formatCoordinates(lair)
      popup.append(title, location, coordinates)
      const marker = L.marker([lair.latitude, lair.longitude], {
        icon,
        title: lair.name,
        alt: `Ubicación de ${lair.name}`,
        keyboard: true,
      })
        .addTo(map)
        .bindPopup(popup)
        .on('click', () => setSelectedId(lair._id))
      marker.getElement().setAttribute('aria-label', `Ubicación de ${lair.name}`)
    }

    // Corrige el tamaño al cambiar de móvil a escritorio o redimensionar.
    const resize = new ResizeObserver(() => {
      map.invalidateSize()
      map.closePopup()
      if (points.length)
        map.fitBounds(
          points.map((lair) => [lair.latitude, lair.longitude]),
          { padding: [45, 45], maxZoom: 8, animate: false },
        )
    })
    resize.observe(container)
    return () => {
      resize.disconnect()
      tiles.off()
      map.remove()
    }
  }, [container, lairs])

  return (
    <section className="lair-map-panel" aria-labelledby="map-title">
      <header className="map-heading">
        <div>
          <p className="eyebrow">RADAR / LOCALIZACIONES</p>
          <h3 id="map-title">
            <MapPinned aria-hidden="true" />
            Territorio del mal.
          </h3>
        </div>
        <Badge variant="secondary">
          {located.length} {located.length === 1 ? 'guarida situada' : 'guaridas situadas'}
        </Badge>
      </header>
      <div ref={setContainer} className="lair-map" role="region" aria-label="Mapa de guaridas" />
      <div className="map-caption">
        <Radio size={16} aria-hidden="true" />
        <span>Selecciona un marcador. Desplázate y usa + / − para explorar.</span>
        <span>{lairs.length - located.length} sin coordenadas</span>
      </div>
      {!located.length && (
        <p className="map-empty">
          Ninguna guarida tiene coordenadas todavía. Usa «Editar ubicación» en una ficha para
          situarla. No se asignan posiciones automáticamente.
        </p>
      )}
      {tileError && (
        <Alert>
          <AlertDescription>
            No se ha podido cargar parte de la cartografía. Los marcadores y las coordenadas de las
            fichas siguen disponibles. Comprueba tu conexión.
          </AlertDescription>
        </Alert>
      )}
      {selected && (
        <div className="map-selection">
          <div>
            <strong>{selected.name}</strong>
            <p>
              {selected.location || 'Sin descripción'} ·{' '}
              {hasCoordinates(selected) ? formatCoordinates(selected) : 'Sin coordenadas'}
            </p>
          </div>
          <Button variant="outline" onClick={() => onEdit(selected)}>
            Editar ubicación seleccionada
          </Button>
        </div>
      )}
    </section>
  )
}
