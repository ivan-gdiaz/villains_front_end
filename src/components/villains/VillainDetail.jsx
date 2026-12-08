import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, MapPin } from 'lucide-react'
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { ErrorMessage } from '@/components/shared/Feedback'
import { ThreatBadge } from './VillainCard'
import VillainForm from './VillainForm'
import VillainPortrait from '@/components/shared/VillainPortrait'
import { getVillain, deleteVillain, reportError } from '@/services/api'

export default function VillainDetail({ villain, token, onUpdated, onDeleted, onExpired }) {
  const [record, setRecord] = useState(null)
  const [mode, setMode] = useState('view')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Se consulta el detalle real (ruta protegida), no solo la tarjeta del listado.
  useEffect(() => {
    const controller = new AbortController()
    getVillain(villain._id, token, controller.signal)
      .then(setRecord)
      .catch((err) => reportError(err, setError, onExpired))
    return () => controller.abort()
  }, [villain._id, token, onExpired])

  async function handleDelete() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await deleteVillain(villain._id, token)
      onDeleted(villain._id)
    } catch (err) {
      reportError(err, setError, onExpired)
    } finally {
      setBusy(false)
    }
  }
  function handleSaved(updated) {
    setRecord(updated)
    onUpdated(updated)
    setMode('view')
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {mode === 'edit' ? 'Editar expediente' : record?.name || villain.name}
        </DialogTitle>
        <DialogDescription>
          {record?.alias || villain.alias} · Ref. {villain._id.slice(-6).toUpperCase()}
        </DialogDescription>
      </DialogHeader>
      <ErrorMessage message={error} />
      {!record && !error && <p role="status">Recuperando expediente…</p>}
      {record &&
        (mode === 'edit' ? (
          <VillainForm
            villain={record}
            token={token}
            onSaved={handleSaved}
            onExpired={onExpired}
            onCancel={() => setMode('view')}
          />
        ) : (
          <>
            <div className="detail-portrait">
              <VillainPortrait villain={record} />
            </div>
            <ThreatBadge level={record.evilLevel} />
            <dl className="record-facts">
              <div>
                <dt>Nombre</dt>
                <dd>{record.name}</dd>
              </div>
              <div>
                <dt>Alias</dt>
                <dd>{record.alias}</dd>
              </div>
              <div>
                <dt>Nivel de maldad</dt>
                <dd>{record.evilLevel.toLocaleString('es-ES')}</dd>
              </div>
              <div>
                <dt>Fecha de alta</dt>
                <dd>{new Date(record.created).toLocaleDateString('es-ES')}</dd>
              </div>
            </dl>
            <Button asChild variant="outline">
              <Link to="/guaridas">
                <MapPin data-icon="inline-start" />
                Explorar guaridas
              </Link>
            </Button>
            <Separator />
            {mode === 'delete' ? (
              <div className="form-stack">
                <Alert variant="destructive">
                  <AlertTitle>¿Eliminar este expediente?</AlertTitle>
                  <AlertDescription>
                    Se borrarán también sus guaridas, esbirros y máquinas de la base de datos. Esta
                    acción es permanente.
                  </AlertDescription>
                </Alert>
                <div className="form-actions">
                  <Button variant="outline" onClick={() => setMode('view')} disabled={busy}>
                    Conservar expediente
                  </Button>
                  <Button variant="destructive" onClick={handleDelete} disabled={busy}>
                    {busy ? 'Eliminando…' : 'Eliminar definitivamente'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="form-actions">
                <Button variant="outline" onClick={() => setMode('delete')}>
                  <Trash2 data-icon="inline-start" />
                  Eliminar
                </Button>
                <Button onClick={() => setMode('edit')}>
                  <Pencil data-icon="inline-start" />
                  Editar expediente
                </Button>
              </div>
            )}
          </>
        ))}
    </>
  )
}
