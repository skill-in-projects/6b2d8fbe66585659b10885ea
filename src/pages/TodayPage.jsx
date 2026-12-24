import { useEffect, useState } from 'react'
import { api, getSavedName, RestingError, saveName } from '../api.js'
import RestingNotice from '../components/RestingNotice.jsx'

export default function TodayPage() {
  const [loaves, setLoaves] = useState(null)
  const [published, setPublished] = useState(false)
  const [name, setName] = useState(getSavedName)
  const [message, setMessage] = useState('')
  const [loadError, setLoadError] = useState('')
  const [busyLoaf, setBusyLoaf] = useState(null)
  const [resting, setResting] = useState(false)

  useEffect(() => {
    api('/today')
      .then((data) => {
        setLoaves(data.loaves)
        setPublished(data.published)
      })
      .catch((err) => {
        if (err instanceof RestingError) setResting(true)
        else setLoadError(err.message)
      })
  }, [])

  function loadBoard() {
    return api('/today').then((data) => {
      setLoaves(data.loaves)
      setPublished(data.published)
    })
  }

  async function reserve(loaf) {
    setMessage('')
    if (!name.trim()) {
      setMessage('Please type your name first.')
      return
    }
    saveName(name)
    setBusyLoaf(loaf.id)
    try {
      await api('/reserve', { method: 'POST', body: JSON.stringify({ loafId: loaf.id, name: name.trim() }) })
      setMessage(`Loaf ${loaf.number} is reserved for you. See My reservation.`)
      await loadBoard()
    } catch (err) {
      if (err instanceof RestingError) {
        setResting(true)
      } else {
        setMessage(err.message)
        loadBoard().catch(() => {})
      }
    } finally {
      setBusyLoaf(null)
    }
  }

  if (resting) return <RestingNotice />

  return (
    <section>
      <h1>Today&apos;s loaves</h1>
      <p className="lead">Every morning at 7 the baker puts 20 fresh sourdough loaves online. Reserve one before they are gone.</p>

      <label className="field-label">
        Your name
        <input
          className="field"
          value={name}
          maxLength={40}
          placeholder="e.g. Maya"
          onChange={(event) => setName(event.target.value)}
        />
      </label>

      {message && <p className="notice" role="status">{message}</p>}
      {loadError && <p className="notice error" role="alert">{loadError}</p>}
      {!loaves && !loadError && <p className="muted">Loading today&apos;s loaves…</p>}
      {loaves && !published && <p className="muted">Today&apos;s loaves are not online yet. Check back soon.</p>}

      {loaves && published && (
        <ul className="loaf-grid">
          {loaves.map((loaf) => (
            <li key={loaf.id} className="card loaf">
              <h2>Loaf {loaf.number}</h2>
              <p className="muted">Sourdough</p>
              {loaf.reserved ? (
                <span className="tag">Reserved</span>
              ) : (
                <button className="btn" disabled={busyLoaf !== null} onClick={() => reserve(loaf)}>
                  {busyLoaf === loaf.id ? 'Reserving…' : 'Reserve'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
