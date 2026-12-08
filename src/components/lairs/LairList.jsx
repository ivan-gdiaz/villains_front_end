import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { EmptyState, ErrorMessage, LoadingCards } from '@/components/shared/Feedback'
import LairCard from './LairCard'
import { createLair, getLairs, reportError } from '@/services/api'

export default function LairList({ villain, token, onExpired }) {
  const [lairs, setLairs] = useState(null)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [values, setValues] = useState({ name: '', location: '' })
  useEffect(() => {
    const controller = new AbortController()
    getLairs(villain._id, token, controller.signal)
      .then(({ data }) => setLairs(data))
      .catch((err) => reportError(err, setError, onExpired))
    return () => controller.abort()
  }, [villain._id, token, onExpired])
  async function handleCreate(event) {
    event.preventDefault()
    if (busy) return
    setFormError('')
    if (!values.name.trim()) {
      setFormError('Indica el nombre de la guarida.')
      return
    }
    setBusy(true)
    try {
      const { data } = await createLair(
        villain._id,
        { name: values.name.trim(), location: values.location.trim() },
        token,
      )
      setLairs([...(lairs || []), data])
      setOpen(false)
      setValues({ name: '', location: '' })
    } catch (err) {
      reportError(err, setFormError, onExpired)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="archive-section">
      <div className="section-heading">
        <h2>
          La red de {villain.name}
          <span>.</span>
        </h2>
        <Button
          onClick={() => {
            setFormError('')
            setOpen(true)
          }}
        >
          <Plus data-icon="inline-start" />
          Nueva guarida
        </Button>
      </div>
      <ErrorMessage message={error} />
      {!lairs && !error && <LoadingCards />}
      {lairs &&
        (lairs.length ? (
          <div className="lair-grid">
            {lairs.map((lair) => (
              <LairCard
                key={lair._id}
                villain={villain}
                lair={lair}
                token={token}
                onExpired={onExpired}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Sin guaridas localizadas"
            description="Registra una ubicación para empezar a seguir la pista."
          />
        ))}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva guarida</DialogTitle>
            <DialogDescription>Se vinculará al expediente de {villain.name}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="form-stack">
            <ErrorMessage message={formError} />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="lair-name">Nombre de la guarida</FieldLabel>
                <Input
                  id="lair-name"
                  required
                  maxLength={100}
                  value={values.name}
                  onChange={(event) => setValues({ ...values, name: event.target.value })}
                  disabled={busy}
                  placeholder="p. ej. Observatorio de medianoche"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="lair-location">Ubicación</FieldLabel>
                <Input
                  id="lair-location"
                  maxLength={200}
                  value={values.location}
                  onChange={(event) => setValues({ ...values, location: event.target.value })}
                  disabled={busy}
                  placeholder="p. ej. Cara oculta de la Luna"
                />
              </Field>
              <Button type="submit" disabled={busy}>
                {busy ? 'Guardando…' : 'Registrar guarida'}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
