import { useState } from 'react'
import { MapPin, ChevronDown } from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import LairResources from './LairResources'
import { hasCoordinates, formatCoordinates } from '@/lib/coordinates'

export default function LairCard({ villain, lair, token, onExpired, onEdit }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <Card>
      <CardHeader>
        <CardDescription>GUARIDA / {villain.name}</CardDescription>
        <CardTitle>{lair.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="location">
          <MapPin size={16} />
          {lair.location || 'Ubicación sin confirmar'}
        </p>
        <p className="lair-coordinates">
          {hasCoordinates(lair) ? formatCoordinates(lair) : 'Sin coordenadas'}
        </p>
        {expanded && (
          <LairResources villain={villain} lair={lair} token={token} onExpired={onExpired} />
        )}
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <Button variant="outline" onClick={() => onEdit(lair)}>
          Editar ubicación
        </Button>
        <Button variant="outline" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          {expanded ? 'Ocultar recursos' : 'Inspeccionar recursos'}
          <ChevronDown data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  )
}
