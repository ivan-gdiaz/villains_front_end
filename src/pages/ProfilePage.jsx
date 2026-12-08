import { Fingerprint, ShieldCheck } from 'lucide-react'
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

export default function ProfilePage({ user, onLogout }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <p className="eyebrow">03 / IDENTIDAD</p>
        <h1>
          El agente
          <br />
          <em>detrás del archivo.</em>
        </h1>
        <p>Tu acreditación para investigar lo imposible.</p>
      </div>
      <Card className="credential">
        <CardHeader>
          <CardDescription>AGENCIA DE ASUNTOS IMPOSIBLES</CardDescription>
          <CardTitle>Acreditación de agente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="credential-symbol">
            <Fingerprint size={70} strokeWidth={1} />
            <Badge variant="secondary">
              <ShieldCheck />
              IDENTIDAD VERIFICADA
            </Badge>
          </div>
          <dl className="record-facts">
            <div>
              <dt>Nombre de agente</dt>
              <dd>{user.username}</dd>
            </div>
            <div>
              <dt>Nombre completo</dt>
              <dd>{user.fullname || 'Sin indicar'}</dd>
            </div>
            <div>
              <dt>Correo</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Alta en la agencia</dt>
              <dd>{new Date(user.creationdate).toLocaleDateString('es-ES')}</dd>
            </div>
          </dl>
        </CardContent>
        <CardFooter>
          <Button variant="outline" onClick={onLogout}>
            Finalizar mi turno
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
