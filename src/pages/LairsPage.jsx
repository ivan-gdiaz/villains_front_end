import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { EmptyState, ErrorMessage, LoadingCards } from '@/components/shared/Feedback'
import LairList from '@/components/lairs/LairList'
import { getVillains, reportError } from '@/services/api'

export default function LairsPage({ token, onExpired }) {
  const [villains, setVillains] = useState(null)
  const [selectedId, setSelectedId] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    getVillains(token, controller.signal)
      .then(({ data }) => {
        setVillains(data)
        setSelectedId(data[0]?._id || '')
      })
      .catch((err) => reportError(err, setError, onExpired))
    return () => controller.abort()
  }, [token, onExpired])
  const selected = villains?.find((villain) => villain._id === selectedId)
  return (
    <div className="page-content">
      <div className="page-heading">
        <p className="eyebrow">02 / RECONOCIMIENTO</p>
        <h1>
          Todo villano
          <br />
          <em>tiene un escondite.</em>
        </h1>
        <p>Localiza sus guaridas y descubre quién —o qué— hay dentro.</p>
      </div>
      <ErrorMessage message={error} />
      {!villains && !error && <LoadingCards />}
      {villains?.length === 0 && (
        <>
          <EmptyState
            title="Todavía no hay expedientes"
            description="Crea primero un villano para registrar sus guaridas."
          />
          <Button asChild>
            <Link to="/archivo">Ir al archivo</Link>
          </Button>
        </>
      )}
      {!!villains?.length && (
        <Field className="villain-selector">
          <FieldLabel htmlFor="selected-villain">Expediente que quieres investigar</FieldLabel>
          <NativeSelect
            id="selected-villain"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {villains.map((villain) => (
              <NativeSelectOption key={villain._id} value={villain._id}>
                {villain.name} · {villain.alias}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
      {selected && (
        <LairList key={selected._id} villain={selected} token={token} onExpired={onExpired} />
      )}
    </div>
  )
}
