const NAME_KEY = 'dawnLoafName'

// Thrown when the database is over its monthly limit: the app shows its resting page.
export class RestingError extends Error {}

export async function api(path, options = {}) {
  const base = window.CONFIG?.API_URL || ''
  const response = await fetch(`${base}/api/bakery${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (response.status === 503 && data.code === 'database_resting') throw new RestingError(data.error)
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
  return data
}

export function getSavedName() {
  return localStorage.getItem(NAME_KEY) || ''
}

export function saveName(name) {
  localStorage.setItem(NAME_KEY, name.trim())
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
