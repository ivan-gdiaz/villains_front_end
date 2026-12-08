const KEY = 'villainlair.jwt'

export function readToken() {
  try {
    return sessionStorage.getItem(KEY) || ''
  } catch {
    return ''
  }
}
export function saveToken(token) {
  try {
    if (token) sessionStorage.setItem(KEY, token)
    else sessionStorage.removeItem(KEY)
  } catch {
    /* Si el navegador bloquea el almacenamiento, la sesión sigue en memoria. */
  }
}
