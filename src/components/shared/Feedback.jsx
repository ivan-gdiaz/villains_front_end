import { AlertCircle, FolderSearch } from 'lucide-react'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'

export function ErrorMessage({ message }) {
  if (!message) return null
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>No se ha podido completar</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

export function LoadingCards() {
  return (
    <div role="status" aria-label="Cargando expedientes" className="dossier-grid">
      {[1, 2, 3].map((n) => (
        <Skeleton key={n} className="h-80 w-full" />
      ))}
      <span className="sr-only">Cargando…</span>
    </div>
  )
}

export function EmptyState({ title, description }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderSearch />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
