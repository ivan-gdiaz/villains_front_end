import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel, FieldGroup, FieldDescription } from '@/components/ui/field'
import { ErrorMessage } from '@/components/shared/Feedback'
import { createLair, updateLair, reportError } from '@/services/api'

export default function LairForm({ villain, lair, token, onSaved, onExpired }) {
  const [values, setValues] = useState({
    name: lair?.name || '',
    location: lair?.location || '',
    latitude: lair?.latitude ?? '',
    longitude: lair?.longitude ?? '',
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
    const latitude = values.latitude === '' ? null : Number(values.latitude)
    const longitude = values.longitude === '' ? null : Number(values.longitude)
    if (!values.name.trim()) {
      setError('Indica el nombre de la guarida.')
      return
    }
    if ((latitude === null) !== (longitude === null)) {
      setError('Introduce latitud y longitud juntas, o deja ambas vacías.')
      return
    }
    if (
      latitude !== null &&
      (!Number.isFinite(latitude) ||
        Math.abs(latitude) > 90 ||
        !Number.isFinite(longitude) ||
        Math.abs(longitude) > 180)
    ) {
      setError('Latitud entre −90 y 90; longitud entre −180 y 180.')
      return
    }
    setBusy(true)
    const body = { name: values.name.trim(), location: values.location.trim(), latitude, longitude }
    try {
      const { data } = lair
        ? await updateLair(villain._id, lair._id, body, token)
        : await createLair(villain._id, body, token)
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
          <FieldLabel htmlFor="lair-name">Nombre de la guarida</FieldLabel>
          <Input
            id="lair-name"
            name="name"
            required
            maxLength={100}
            value={values.name}
            onChange={handleChange}
            disabled={busy}
            placeholder="p. ej. Mazmorra del eclipse"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lair-location">Ubicación</FieldLabel>
          <Input
            id="lair-location"
            name="location"
            maxLength={200}
            value={values.location}
            onChange={handleChange}
            disabled={busy}
            placeholder="p. ej. Toledo"
          />
        </Field>
        <FieldGroup className="coordinate-fields">
          <Field>
            <FieldLabel htmlFor="lair-latitude">Latitud</FieldLabel>
            <Input
              id="lair-latitude"
              name="latitude"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={values.latitude}
              onChange={handleChange}
              disabled={busy}
              placeholder="39.8628"
              aria-describedby="coordinates-help"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="lair-longitude">Longitud</FieldLabel>
            <Input
              id="lair-longitude"
              name="longitude"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={values.longitude}
              onChange={handleChange}
              disabled={busy}
              placeholder="-4.0273"
              aria-describedby="coordinates-help"
            />
          </Field>
        </FieldGroup>
        <FieldDescription id="coordinates-help">
          Coordenadas geográficas en grados decimales. Opcionales: deja ambas vacías si no se
          conocen o para quitar el marcador. Escribir un lugar no calcula sus coordenadas.
        </FieldDescription>
        <Button type="submit" disabled={busy}>
          {busy ? 'Guardando…' : lair ? 'Guardar ubicación' : 'Registrar guarida'}
        </Button>
      </FieldGroup>
    </form>
  )
}
