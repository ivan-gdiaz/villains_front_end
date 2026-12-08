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

export default function LairCard({ villain, lair, token, onExpired }) {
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
        {expanded && (
          <LairResources villain={villain} lair={lair} token={token} onExpired={onExpired} />
        )}
      </CardContent>
      <CardFooter>
        <Button variant="outline" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          {expanded ? 'Ocultar recursos' : 'Inspeccionar recursos'}
          <ChevronDown data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  )
}
