import { ScanEye } from 'lucide-react'

export default function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <ScanEye aria-hidden="true" />
      </span>
      <span>
        VILLAIN<span className="brand-light">LAIR</span>
        <small>AGENCIA DE ASUNTOS IMPOSIBLES</small>
      </span>
    </span>
  )
}
