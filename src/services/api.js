// El navegador habla con /api; Vite (o server.js) reenvía al backend.
// Así usamos la API original sin añadir CORS ni exponer la conexión a MongoDB.
async function request(path, { token, method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No podemos conectar. Comprueba tu conexión e inténtalo de nuevo.')
  }
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    const error = new Error(
      response.status >= 500
        ? 'La central no responde. Inténtalo de nuevo en unos instantes.'
        : result?.error || result?.message || 'No se ha podido completar la operación.',
    )
    error.status = response.status
    throw error
  }
  return result
}

export const signIn = (credentials) =>
  request('/users/signin', { method: 'POST', body: credentials })
export const register = (user) => request('/users', { method: 'POST', body: user })
export const getProfile = (token, signal) => request('/users/secure', { token, signal })
export const getVillains = (token, signal) => request('/villains', { token, signal })
export const getVillain = (id, token, signal) => request(`/villains/${id}`, { token, signal })
export const createVillain = (villain, token) =>
  request('/villains', { method: 'POST', body: villain, token })
export const updateVillain = (id, villain, token) =>
  request(`/villains/${id}`, { method: 'PUT', body: villain, token })
export const deleteVillain = (id, token) => request(`/villains/${id}`, { method: 'DELETE', token })
export const getLairs = (villainId, token, signal) =>
  request(`/villains/${villainId}/lairs`, { token, signal })
export const createLair = (villainId, lair, token) =>
  request(`/villains/${villainId}/lairs`, { method: 'POST', body: lair, token })
export const getMinions = (villainId, lairId, token, signal) =>
  request(`/villains/${villainId}/lairs/${lairId}/minions`, { token, signal })
export const getDevices = (villainId, lairId, token, signal) =>
  request(`/villains/${villainId}/lairs/${lairId}/devices`, { token, signal })

// Los componentes pasan el mismo handler desde App mediante props.
export function reportError(error, setError, onExpired) {
  if (error.name === 'AbortError') return
  if (error.status === 401) onExpired()
  else setError(error.message)
}

export const updateLair = (villainId, lairId, lair, token) =>
  request(`/villains/${villainId}/lairs/${lairId}`, { method: 'PUT', body: lair, token })
