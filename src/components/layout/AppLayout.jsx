import { NavLink, Link, Outlet } from 'react-router-dom'
import { FolderLock, MapPin, Fingerprint, LogOut, ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Brand from '@/components/shared/Brand'

export default function AppLayout({ user, onLogout }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/archivo" aria-label="VillainLair, archivo">
          <Brand />
        </Link>
        <p className="eyebrow nav-label">CENTRO DE OPERACIONES</p>
        <nav aria-label="Navegación principal">
          <NavLink to="/archivo">
            <FolderLock />
            <span>Archivo de villanos</span>
            <span className="nav-number">01</span>
          </NavLink>
          <NavLink to="/guaridas">
            <MapPin />
            <span>Guaridas</span>
            <span className="nav-number">02</span>
          </NavLink>
          <NavLink to="/perfil">
            <Fingerprint />
            <span>Mi acreditación</span>
            <span className="nav-number">03</span>
          </NavLink>
        </nav>
        <div className="sidebar-note">
          <span className="status-dot" /> EL MAL NO DESCANSA.<p>Nosotros archivamos.</p>
          <ArrowUpRight aria-hidden="true" />
        </div>
        <div className="agent">
          <span className="agent-avatar">{user.username.slice(0, 2).toUpperCase()}</span>
          <div>
            <strong>{user.fullname || user.username}</strong>
            <small>Agente de campo</small>
          </div>
          <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Cerrar sesión">
            <LogOut />
          </Button>
        </div>
      </aside>
      <div className="workspace">
        <header className="workspace-top">
          <span>
            DIVISIÓN DE INTELIGENCIA <span className="top-divider">/</span> VILLAINLAIR
          </span>
          <span>
            <span className="status-dot" /> ACCESO AUTORIZADO
          </span>
        </header>
        <main id="main-content">
          <Outlet />
        </main>
        <footer className="workspace-footer">
          <span>AGENCIA DE ASUNTOS IMPOSIBLES</span>
          <span>Para grandes amenazas, pequeños detalles.</span>
        </footer>
      </div>
    </div>
  )
}
