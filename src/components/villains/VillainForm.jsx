import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel, FieldDescription, FieldGroup } from '@/components/ui/field'
import { ErrorMessage } from '@/components/shared/Feedback'
import { createVillain, updateVillain, reportError } from '@/services/api'

export default function VillainForm({ villain, token, onSaved, onExpired, onCancel }) {
  const [values, setValues] = useState({
    name: villain?.name || '',
    alias: villain?.alias || '',
    evilLevel: villain?.evilLevel ?? 1000,
    imageUrl: villain?.imageUrl || '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }
  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    const body = {
      name: values.name.trim(),
      alias: values.alias.trim(),
      evilLevel: Number(values.evilLevel),
      imageUrl: values.imageUrl.trim(),
    }
    if (!body.name || !body.alias || !Number.isSafeInteger(body.evilLevel) || body.evilLevel < 0) {
      setError('Completa nombre y alias e indica un nivel entero igual o mayor que cero.')
      return
    }
    setBusy(true)
    try {
      const { data } = villain
        ? await updateVillain(villain._id, body, token)
        : await createVillain(body, token)
      onSaved(data)
    } catch (err) {
      reportError(err, setError, onExpired)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={handleSubmit} className="form-stack">
      <ErrorMessage message={error} />
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="villain-name">Nombre del villano</FieldLabel>
          <Input
            id="villain-name"
            name="name"
            value={values.name}
            onChange={handleChange}
            required
            maxLength={100}
            disabled={busy}
            placeholder="p. ej. Doctora Eclipse"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="villain-alias">Alias</FieldLabel>
          <Input
            id="villain-alias"
            name="alias"
            value={values.alias}
            onChange={handleChange}
            required
            maxLength={150}
            disabled={busy}
            placeholder="p. ej. La ladrona de soles"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="evil-level">Nivel de maldad</FieldLabel>
          <Input
            id="evil-level"
            name="evilLevel"
            type="number"
            min="0"
            step="1"
            max={Number.MAX_SAFE_INTEGER}
            value={values.evilLevel}
            onChange={handleChange}
            required
            disabled={busy}
          />
          <FieldDescription>A partir de 8.000 se clasifica como amenaza crítica.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="villain-image">URL de la imagen</FieldLabel>
          <Input
            id="villain-image"
            name="imageUrl"
            type="url"
            pattern="https://.*"
            value={values.imageUrl}
            onChange={handleChange}
            maxLength={2048}
            disabled={busy}
            placeholder="https://…"
          />
          <FieldDescription>
            Opcional. Usa una imagen HTTPS con permiso de uso. Se muestra en formato cuadrado; si
            falta o no carga, aparece el retrato simbólico.
          </FieldDescription>
        </Field>
        <div className="form-actions">
          <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? 'Guardando…' : villain ? 'Guardar cambios' : 'Crear expediente'}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
