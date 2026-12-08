import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel, FieldDescription, FieldGroup } from '@/components/ui/field'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ErrorMessage } from '@/components/shared/Feedback'
import Brand from '@/components/shared/Brand'
import Portrait from '@/components/shared/Portrait'
import { signIn, register, getProfile } from '@/services/api'

export default function AuthPage({ registering = false, onLogin, notice }) {
  const [values, setValues] = useState({ username: '', password: '', fullname: '', email: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(false)

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    if (new TextEncoder().encode(values.password).length > 72) {
      setError('La contraseña supera los 72 bytes. Usa una más corta.')
      return
    }
    setBusy(true)
    try {
      if (registering) {
        await register(values)
        setCreated(true)
        setValues({ ...values, password: '' })
      } else {
        const { token } = await signIn({ username: values.username, password: values.password })
        const { data: user } = await getProfile(token)
        onLogin({ token, user })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-story">
        <Brand />
        <div className="auth-heading">
          <p className="eyebrow">INFORMACIÓN CLASIFICADA · NIVEL 01</p>
          <h1>
            El mundo tiene <br />
            villanos.
            <br />
            <em>
              Nosotros, <br />
              sus expedientes.
            </em>
          </h1>
          <p>
            Identifica amenazas. Localiza guaridas.
            <br />
            Conecta las piezas antes de que sea tarde.
          </p>
        </div>
        <div className="auth-art">
          <span className="art-file">
            EXPEDIENTE
            <br />
            <strong>V—001</strong>
          </span>
          <Portrait name="Nefario" large />
          <span className="classified-stamp">CLASIFICADO</span>
        </div>
        <div className="auth-bottom">
          <span>EST. 2026 / A.A.I.</span>
          <span>EL MAL ESTÁ EN LOS DETALLES ↗</span>
        </div>
      </section>
      <main className="auth-main" id="main-content">
        <span className="auth-top-note">
          <LockKeyhole size={14} /> SOLO PERSONAL AUTORIZADO
        </span>
        <div className="auth-form-wrap">
          <span className="section-index">{registering ? '02' : '01'} / IDENTIFICACIÓN</span>
          <h2>{registering ? 'Tu primera misión.' : 'Bienvenido, agente.'}</h2>
          <p className="muted">
            {registering
              ? 'Crea tu acreditación y entra en la central.'
              : 'Identifícate para acceder al archivo del mal.'}
          </p>
          {notice && !registering && (
            <Alert>
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          )}
          <ErrorMessage message={error} />
          {created ? (
            <div className="registration-success">
              <ShieldCheck />
              <h3>Acreditación creada.</h3>
              <p>Ya puedes entrar con tu usuario y contraseña.</p>
              <Button asChild size="lg">
                <Link to="/login">
                  Ir al acceso <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                {registering && (
                  <Field>
                    <FieldLabel htmlFor="fullname">Nombre completo</FieldLabel>
                    <Input
                      id="fullname"
                      name="fullname"
                      autoComplete="name"
                      maxLength={100}
                      value={values.fullname}
                      onChange={handleChange}
                      placeholder="Tu nombre"
                      disabled={busy}
                    />
                  </Field>
                )}
                <Field>
                  <FieldLabel htmlFor="username">Nombre de agente</FieldLabel>
                  <Input
                    id="username"
                    name="username"
                    autoComplete="username"
                    placeholder="p. ej. agente_007"
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_]{3,30}"
                    title="Entre 3 y 30 letras, números o guion bajo"
                    value={values.username}
                    onChange={handleChange}
                    disabled={busy}
                  />
                </Field>
                {registering && (
                  <Field>
                    <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                      value={values.email}
                      onChange={handleChange}
                      placeholder="agente@ejemplo.es"
                      disabled={busy}
                    />
                  </Field>
                )}
                <Field>
                  <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={registering ? 'new-password' : 'current-password'}
                    required
                    minLength={8}
                    maxLength={72}
                    value={values.password}
                    onChange={handleChange}
                    placeholder="Tu clave de acceso"
                    disabled={busy}
                  />
                  {registering && (
                    <FieldDescription>Mínimo 8 caracteres; máximo 72 bytes.</FieldDescription>
                  )}
                </Field>
                <Button type="submit" size="lg" disabled={busy}>
                  {busy
                    ? 'Comprobando…'
                    : registering
                      ? 'Crear acreditación'
                      : 'Entrar en la central'}
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </FieldGroup>
            </form>
          )}
          <p className="auth-switch">
            {registering ? '¿Ya tienes acreditación?' : '¿Tu primera misión?'}{' '}
            <Link to={registering ? '/login' : '/registro'}>
              {registering ? 'Inicia sesión' : 'Crea tu cuenta'}
            </Link>
          </p>
          <div className="auth-assurance">
            <ShieldCheck size={18} />
            <span>
              Tu identidad abre la puerta.
              <br />
              La curiosidad hace el resto.
            </span>
          </div>
        </div>
        <span className="auth-bottom-note">VILLAINLAIR / CENTRAL DE OPERACIONES</span>
      </main>
    </div>
  )
}
