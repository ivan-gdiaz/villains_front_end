import { useState, useEffect } from 'react'
import { Bot, Zap } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { ErrorMessage } from '@/components/shared/Feedback'
import { getMinions, getDevices, reportError } from '@/services/api'

export default function LairResources({ villain, lair, token, onExpired }) {
  const [resources, setResources] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      getMinions(villain._id, lair._id, token, controller.signal),
      getDevices(villain._id, lair._id, token, controller.signal),
    ])
      .then(([minions, devices]) => setResources({ minions: minions.data, devices: devices.data }))
      .catch((err) => reportError(err, setError, onExpired))
    return () => controller.abort()
  }, [villain._id, lair._id, token, onExpired])
  return (
    <div className="resources">
      <Separator />
      <ErrorMessage message={error} />
      {!resources && !error && <p role="status">Inspeccionando recursos…</p>}
      {resources && (
        <>
          <h4>
            <Bot size={16} />
            Esbirros ({resources.minions.length})
          </h4>
          {resources.minions.length ? (
            <ul>
              {resources.minions.map((minion) => (
                <li key={minion._id}>
                  <strong>{minion.name}</strong>
                  <span>
                    {minion.eyeCount} {minion.eyeCount === 1 ? 'ojo' : 'ojos'} ·{' '}
                    {minion.expendable ? 'Prescindible' : 'Imprescindible'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No hay esbirros registrados.</p>
          )}
          <h4>
            <Zap size={16} />
            Máquinas ({resources.devices.length})
          </h4>
          {resources.devices.length ? (
            <ul>
              {resources.devices.map((device) => (
                <li key={device._id}>
                  <strong>{device.name}</strong>
                  <span>
                    {device.status} · {device.power || 'Potencia desconocida'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No hay máquinas registradas.</p>
          )}
        </>
      )}
    </div>
  )
}
