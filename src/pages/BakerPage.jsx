import { useEffect, useState } from 'react'
import { api, formatTime, RestingError } from '../api.js'
import RestingNotice from '../components/RestingNotice.jsx'

const LOAVES_PER_DAY = 20

function fetchBoard() {
  return Promise.all([api('/today'), api('/baker/reservations')]).then(([today, reservations]) => ({
    published: today.published,
    reservations,
  }))
}

export default function BakerPage() {
  const [published, setPublished] = useState(false)
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [resting, setResting] = useState(false)
  const [race, setRace] = useState(null)
  const [racing, setRacing] = useState(false)

  function show(board) {
    setPublished(board.published)
    setReservations(board.reservations)
  }

  function fail(err) {
    if (err instanceof RestingError) setResting(true)
    else setMessage(err.message)
  }

  useEffect(() => {
    fetchBoard()
      .then(show)
      .catch(fail)
      .finally(() => setLoading(false))
  }, [])

  async function refresh() {
    setLoading(true)
    setMessage('')
    try {
      show(await fetchBoard())
    } catch (err) {
      fail(err)
    } finally {
      setLoading(false)
    }
  }

  async function publish() {
    setBusy(true)
    setMessage('')
    try {
      await api('/baker/publish', { method: 'POST' })
      setMessage(`Today's ${LOAVES_PER_DAY} loaves are online.`)
      show(await fetchBoard())
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  async function fireTogether() {
    setRacing(true)
    setMessage('')
    try {
      const result = await api('/baker/race', { method: 'POST' })
      const winners = result.answers.filter((item) => item.result === 'Reserved').length
      setRace(result)
      setMessage(`Done: ${winners} of ${result.answers.length} requests got a loaf.`)
      show(await fetchBoard())
    } catch (err) {
      fail(err)
    } finally {
      setRacing(false)
    }
  }

  if (resting) return <RestingNotice />

  return (
    <section>
      <h1>Baker</h1>
      <p className="lead">Today&apos;s reservations, with the loaf each customer chose.</p>

      <div className="baker-actions">
        <button className="btn" onClick={publish} disabled={busy || published}>
          {published ? "Today's loaves are online" : `Put today's ${LOAVES_PER_DAY} loaves online`}
        </button>
        <button className="btn secondary" onClick={refresh} disabled={loading}>
          Refresh
        </button>
      </div>

      {message && <p className="notice" role="status">{message}</p>}
      {loading && <p className="muted">Loading reservations…</p>}

      {!loading && (
        <>
          <p className="muted">{reservations.length} of {LOAVES_PER_DAY} loaves reserved</p>
          {reservations.length === 0 ? (
            <p className="muted">No reservations yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Loaf</th>
                    <th>Customer</th>
                    <th>Reserved at</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((item) => (
                    <tr key={item.loafId}>
                      <td>{item.loafNumber}</td>
                      <td>{item.customerName}</td>
                      <td>{formatTime(item.reservedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <h2>Fire together</h2>
      <p className="muted">Sends 50 reservation requests at the same moment for the last 2 loaves.</p>
      <div className="baker-actions">
        <button className="btn" onClick={fireTogether} disabled={racing}>
          {racing ? 'Sending 50 requests…' : 'Fire together'}
        </button>
      </div>

      {race && (
        <div className="race-grid">
          <div className="card">
            <h3>Each answer</h3>
            <ol className="race-list">
              {race.answers.map((item) => (
                <li key={item.buyer}>
                  {item.buyer}: <strong>{item.result}</strong>
                </li>
              ))}
            </ol>
          </div>
          <div className="card">
            <h3>Reservations</h3>
            {race.reservations.length === 0 ? (
              <p className="muted">No reservations.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Reserved at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {race.reservations.map((item) => (
                      <tr key={item.customerName}>
                        <td>{item.customerName}</td>
                        <td>{formatTime(item.reservedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="card">
            <h3>Loaves left</h3>
            <p className="big-number">{race.loavesLeft}</p>
          </div>
        </div>
      )}
    </section>
  )
}
