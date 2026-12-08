import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import AuthPage from '@/pages/AuthPage'
import ArchivePage from '@/pages/ArchivePage'
import LairsPage from '@/pages/LairsPage'
import ProfilePage from '@/pages/ProfilePage'
import { EmptyState, ErrorMessage } from '@/components/shared/Feedback'
import { Button } from '@/components/ui/button'
import { getProfile } from '@/services/api'
import { readToken, saveToken } from '@/services/session'

export default function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(readToken()))
  const [startupError, setStartupError] = useState('')
  const [notice, setNotice] = useState('')

  // Al montar: el servidor verifica el token guardado antes de abrir el archivo.
  useEffect(() => {
    const token = readToken()
    if (!token) return
    const controller = new AbortController()
    getProfile(token, controller.signal)
      .then(({ data: user }) => setSession({ token, user }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        if (error.status === 401) {
          saveToken('')
          setNotice('Tu sesión ha caducado. Identifícate de nuevo.')
        } else setStartupError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false)
      })
    return () => controller.abort()
  }, [])

  function handleLogin(nextSession) {
    saveToken(nextSession.token)
    setSession(nextSession)
    setNotice('')
  }
  function handleLogout() {
    saveToken('')
    setSession(null)
    setStartupError('')
    setNotice('Turno finalizado. Hasta la próxima misión.')
  }
  function handleExpired() {
    saveToken('')
    setSession(null)
    setNotice('Tu sesión ha caducado. Identifícate de nuevo.')
  }

  if (checking)
    return (
      <div className="startup" role="status">
        Conectando con la central…
      </div>
    )
  if (startupError)
    return (
      <div className="startup">
        <ErrorMessage message={startupError} />
        <Button onClick={() => window.location.reload()}>Reintentar</Button>
        <Button variant="outline" onClick={handleLogout}>
          Volver al acceso
        </Button>
      </div>
    )

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <Routes>
        <Route path="/" element={<Navigate to={session ? '/archivo' : '/login'} replace />} />
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to="/archivo" replace />
            ) : (
              <AuthPage key="login" onLogin={handleLogin} notice={notice} />
            )
          }
        />
        <Route
          path="/registro"
          element={
            session ? (
              <Navigate to="/archivo" replace />
            ) : (
              <AuthPage key="register" registering onLogin={handleLogin} />
            )
          }
        />
        <Route
          element={
            session ? (
              <AppLayout user={session.user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route
            path="/archivo"
            element={<ArchivePage token={session?.token} onExpired={handleExpired} />}
          />
          <Route
            path="/guaridas"
            element={<LairsPage token={session?.token} onExpired={handleExpired} />}
          />
          <Route
            path="/perfil"
            element={session && <ProfilePage user={session.user} onLogout={handleLogout} />}
          />
        </Route>
        <Route
          path="*"
          element={
            <div className="startup">
              <EmptyState
                title="Expediente no encontrado"
                description="Esta dirección no está en nuestros archivos."
              />
              <Button asChild>
                <a href={import.meta.env.BASE_URL}>Volver a la central</a>
              </Button>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
