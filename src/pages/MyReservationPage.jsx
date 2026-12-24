import { useEffect, useState } from 'react'
import { api, formatTime, getSavedName, RestingError, saveName } from '../api.js'
import RestingNotice from '../components/RestingNotice.jsx'

function findReservation(name) {
  return api(`/my-reservation?name=${encodeURIComponent(name)}`).then((data) => data.reservation)
}

export default function MyReservationPage() {
  const [name, setName] = useState(getSavedName)
  const [reservation, setReservation] = useState(null)
  const [checked, setChecked] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [resting, setResting] = useState(false)

  useEffect(() => {
    const saved = getSavedName()
    if (!saved) return
    findReservation(saved)
      .then((found) => {
        setReservation(found)
        setChecked(true)
      })
      .catch((err) => {
        if (err instanceof RestingError) setResting(true)
        else setMessage(err.message)
      })
  }, [])

  function fail(err) {
    if (err instanceof RestingError) setResting(true)
    else setMessage(err.message)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) {
      setMessage('Please type your name.')
      return
    }
    saveName(name)
    setBusy(true)
    setMessage('')
    try {
      setReservation(await findReservation(name.trim()))
      setChecked(true)
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  async function cancel() {
    setBusy(true)
    setMessage('')
    try {
      await api('/cancel', { method: 'POST', body: JSON.stringify({ name: name.trim() }) })
      setReservation(null)
      setMessage('Your reservation is cancelled. The loaf is free again.')
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  if (resting) return <RestingNotice />

  return (
    <section>
      <h1>My reservation</h1>

      <form className="name-form" onSubmit={handleSubmit}>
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
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Checking…' : 'Show my reservation'}
        </button>
      </form>

      {message && <p className="notice" role="status">{message}</p>}

      {!checked && <p className="muted">Type your name and press Show to see your loaf.</p>}
      {checked && !reservation && <p className="muted">You have no loaf reserved today. Reserve one on Today&apos;s loaves.</p>}
      {checked && reservation && (
        <div className="card">
          <h2>Loaf {reservation.loafNumber}</h2>
          <p className="muted">Reserved at {formatTime(reservation.reservedAt)}</p>
          <button className="btn secondary" onClick={cancel} disabled={busy}>
            Cancel reservation
          </button>
        </div>
      )}
    </section>
  )
}
