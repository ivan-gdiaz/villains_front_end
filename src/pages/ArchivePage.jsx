import { useEffect, useState } from 'react'
import { Plus, Radar, ArrowUpRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { ErrorMessage, EmptyState, LoadingCards } from '@/components/shared/Feedback'
import VillainCard from '@/components/villains/VillainCard'
import VillainForm from '@/components/villains/VillainForm'
import VillainDetail from '@/components/villains/VillainDetail'
import VillainEvilChart from '@/components/villains/VillainEvilChart'
import { getVillains, reportError } from '@/services/api'

export default function ArchivePage({ token, onExpired }) {
  const [villains, setVillains] = useState(null)
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('danger')
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    getVillains(token, controller.signal)
      .then(({ data }) => setVillains(data))
      .catch((err) => reportError(err, setError, onExpired))
    return () => controller.abort()
  }, [token, onExpired])

  async function handleRefresh() {
    setError('')
    setNotice('')
    try {
      const { data } = await getVillains(token)
      setVillains(data)
    } catch (err) {
      reportError(err, setError, onExpired)
    }
  }
  function handleCreated(villain) {
    setVillains([villain, ...(villains || [])])
    setDialog(null)
    setNotice('Expediente creado y guardado en la central.')
  }
  function handleUpdated(villain) {
    setVillains(villains.map((item) => (item._id === villain._id ? villain : item)))
    setNotice('Expediente actualizado.')
  }
  function handleDeleted(id) {
    setVillains(villains.filter((item) => item._id !== id))
    setDialog(null)
    setNotice('Expediente y recursos asociados eliminados.')
  }

  const filtered = (villains || []).filter((villain) =>
    `${villain.name} ${villain.alias}`
      .toLocaleLowerCase('es')
      .includes(query.toLocaleLowerCase('es').trim()),
  )
  filtered.sort((a, b) =>
    order === 'name' ? a.name.localeCompare(b.name, 'es') : b.evilLevel - a.evilLevel,
  )
  const critical = (villains || []).filter((villain) => villain.evilLevel >= 8000).length

  return (
    <div className="page-content">
      <section className="archive-hero">
        <div>
          <p className="eyebrow">01 / ARCHIVO CENTRAL</p>
          <h1>
            Conoce a<br />
            <em>tu antagonista.</em>
          </h1>
          <p>
            Cada gran plan empieza con un expediente.
            <br />
            El suyo también.
          </p>
          <Button asChild variant="outline">
            <Link to="/guaridas">
              Localizar guaridas <ArrowUpRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
        <div className="radar-art" aria-hidden="true">
          <div className="radar-ring ring-one" />
          <div className="radar-ring ring-two" />
          <div className="radar-ring ring-three" />
          <div className="radar-cross" />
          <Radar />
          <span className="radar-dot dot-one" />
          <span className="radar-dot dot-two" />
          <span className="radar-label">OBSERVAR. CONECTAR. ANTICIPAR.</span>
        </div>
        <span className="hero-corner">A.A.I. / INTELIGENCIA</span>
      </section>
      <div className="stats-strip">
        <div>
          <span>EXPEDIENTES ACTIVOS</span>
          <strong>{villains ? String(villains.length).padStart(2, '0') : '—'}</strong>
        </div>
        <div>
          <span>AMENAZAS CRÍTICAS</span>
          <strong>{villains ? String(critical).padStart(2, '0') : '—'}</strong>
        </div>
        <div>
          <span>MÁXIMO NIVEL DE MALDAD</span>
          <strong>
            {villains?.length
              ? Math.max(...villains.map((v) => v.evilLevel)).toLocaleString('es-ES')
              : '—'}
          </strong>
        </div>
      </div>
      <VillainEvilChart villains={villains} error={error} />
      <section className="archive-section" aria-labelledby="archive-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">BASE DE DATOS / VILLANOS</p>
            <h2 id="archive-title">
              Personas de interés<span>.</span>
            </h2>
          </div>
          <Button onClick={() => setDialog({ mode: 'create' })}>
            <Plus data-icon="inline-start" />
            Nuevo expediente
          </Button>
        </div>
        <div className="archive-toolbar">
          <Field>
            <FieldLabel htmlFor="search" className="sr-only">
              Buscar por nombre o alias
            </FieldLabel>
            <Input
              id="search"
              type="search"
              placeholder="Buscar por nombre o alias…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </Field>
          <Field className="sort-field">
            <FieldLabel htmlFor="order" className="sr-only">
              Ordenar expedientes
            </FieldLabel>
            <NativeSelect
              id="order"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
            >
              <NativeSelectOption value="danger">Mayor amenaza primero</NativeSelectOption>
              <NativeSelectOption value="name">Nombre A–Z</NativeSelectOption>
            </NativeSelect>
          </Field>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            aria-label="Actualizar archivo"
          >
            <RefreshCw />
          </Button>
        </div>
        <ErrorMessage message={error} />
        {notice && (
          <p role="status" className="success-notice">
            {notice}
          </p>
        )}
        {!villains && !error ? (
          <LoadingCards />
        ) : (
          villains && (
            <>
              <p className="result-count" aria-live="polite">
                {filtered.length}{' '}
                {filtered.length === 1 ? 'expediente localizado' : 'expedientes localizados'}
              </p>
              {filtered.length ? (
                <div className="dossier-grid">
                  {filtered.map((villain) => (
                    <VillainCard
                      key={villain._id}
                      villain={villain}
                      onOpen={(selected) => setDialog({ mode: 'detail', villain: selected })}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title={query ? 'Sin coincidencias' : 'El archivo empieza contigo'}
                  description={
                    query
                      ? 'Prueba con otro nombre o alias.'
                      : 'Crea el primer expediente con el botón superior.'
                  }
                />
              )}
            </>
          )
        )}
        <p className="image-credits">
          Retratos del catálogo: robots de{' '}
          <a href="https://www.dicebear.com/styles/bottts/" target="_blank" rel="noreferrer">
            Bottts · Pablo Stanley / DiceBear
          </a>
          . Son representaciones simbólicas de los personajes.
        </p>
      </section>
      <Dialog
        open={!!dialog}
        onOpenChange={(open) => {
          if (!open) setDialog(null)
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          {dialog?.mode === 'create' && (
            <>
              <DialogHeader>
                <DialogTitle>Nuevo expediente</DialogTitle>
                <DialogDescription>
                  Identifica al villano. Los datos se guardarán en la central.
                </DialogDescription>
              </DialogHeader>
              <VillainForm
                token={token}
                onSaved={handleCreated}
                onExpired={onExpired}
                onCancel={() => setDialog(null)}
              />
            </>
          )}
          {dialog?.mode === 'detail' && (
            <VillainDetail
              key={dialog.villain._id}
              villain={dialog.villain}
              token={token}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
              onExpired={onExpired}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
