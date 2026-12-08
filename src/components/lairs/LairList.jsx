import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { EmptyState, ErrorMessage, LoadingCards } from '@/components/shared/Feedback'
import LairCard from './LairCard'
import LairForm from './LairForm'
import LairMap from './LairMap'
import { getLairs, reportError } from '@/services/api'

export default function LairList({ villain, token, onExpired }) {
  const [lairs, setLairs] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    getLairs(villain._id, token, controller.signal)
      .then(({ data }) => setLairs(data))
      .catch((err) => reportError(err, setError, onExpired))
    return () => controller.abort()
  }, [villain._id, token, onExpired])
  function handleSaved(saved) {
    setLairs((current) =>
      current.some((lair) => lair._id === saved._id)
        ? current.map((lair) => (lair._id === saved._id ? saved : lair))
        : [...current, saved],
    )
    setDialog(null)
  }
  function handleEdit(lair) {
    setDialog({ lair })
  }
  return (
    <section className="archive-section">
      <div className="section-heading">
        <h2>
          La red de {villain.name}
          <span>.</span>
        </h2>
        <Button onClick={() => setDialog({ lair: null })} disabled={!lairs}>
          <Plus data-icon="inline-start" />
          Nueva guarida
        </Button>
      </div>
      <ErrorMessage message={error} />
      {!lairs && !error && <LoadingCards />}
      {lairs && (
        <>
          <LairMap lairs={lairs} onEdit={handleEdit} />
          {lairs.length ? (
            <div className="lair-grid">
              {lairs.map((lair) => (
                <LairCard
                  key={lair._id}
                  villain={villain}
                  lair={lair}
                  token={token}
                  onExpired={onExpired}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Sin guaridas localizadas"
              description="Registra una ubicación para empezar a seguir la pista."
            />
          )}
        </>
      )}
      <Dialog
        open={!!dialog}
        onOpenChange={(open) => {
          if (!open) setDialog(null)
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialog?.lair ? 'Editar guarida' : 'Nueva guarida'}</DialogTitle>
            <DialogDescription>
              Expediente de {villain.name}. La ubicación se guarda en la central.
            </DialogDescription>
          </DialogHeader>
          {dialog && (
            <LairForm
              key={dialog.lair?._id || 'new'}
              villain={villain}
              lair={dialog.lair}
              token={token}
              onSaved={handleSaved}
              onExpired={onExpired}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
