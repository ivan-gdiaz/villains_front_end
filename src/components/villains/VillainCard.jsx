import { ArrowUpRight } from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import VillainPortrait from '@/components/shared/VillainPortrait'

export function ThreatBadge({ level }) {
  return (
    <Badge variant={level >= 8000 ? 'destructive' : 'secondary'}>
      {level >= 8000 ? 'AMENAZA CRÍTICA' : level >= 4000 ? 'RIESGO ALTO' : 'EN OBSERVACIÓN'}
    </Badge>
  )
}

export default function VillainCard({ villain, onOpen }) {
  return (
    <Card className="dossier-card">
      <div className="dossier-art">
        <VillainPortrait villain={villain} />
        <span className="file-id">REF. {villain._id.slice(-6).toUpperCase()}</span>
      </div>
      <CardHeader>
        <CardDescription>{villain.alias}</CardDescription>
        <CardTitle>{villain.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <ThreatBadge level={villain.evilLevel} />
        <div className="evil-meter">
          <span>NIVEL DE MALDAD</span>
          <strong>{villain.evilLevel.toLocaleString('es-ES')}</strong>
        </div>
        <div className="meter-track" aria-hidden="true">
          <span style={{ width: `${Math.min(100, villain.evilLevel / 100)}%` }} />
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" onClick={() => onOpen(villain)}>
          Abrir expediente <ArrowUpRight data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  )
}
