import { useState, useEffect, useRef } from 'react'
import Layout from '../../components/Layout'
import { api } from '../../api/client'

const MILES_RADIUS = 15

function fmt(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

// Haversine distance in miles
function distanceMiles(lat1, lng1, lat2, lng2) {
  const R = 3958.8 // Earth radius miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function JobQueue() {
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acting, setActing] = useState(null)
  const [myLoc, setMyLoc] = useState(null)
  const [locDenied, setLocDenied] = useState(false)
  const locRef = useRef(null)

  useEffect(() => {
    if (!navigator.geolocation) { setLocDenied(true); fetchQueue(null); return }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setMyLoc(loc)
        locRef.current = loc
        fetchQueue(loc)
      },
      () => { setLocDenied(true); fetchQueue(null) }
    )
  }, [])

  async function fetchQueue(loc) {
    try {
      const data = await api.get('/bookings/queue')
      let jobs = data.queue
      // Attach distance and filter to 15-mile radius if location available
      const currentLoc = loc || locRef.current
      if (currentLoc) {
        jobs = jobs
          .map(b => {
            const dist = (b.location_lat && b.location_lng)
              ? distanceMiles(currentLoc.lat, currentLoc.lng, parseFloat(b.location_lat), parseFloat(b.location_lng))
              : null
            return { ...b, _dist: dist }
          })
          .filter(b => b._dist === null || b._dist <= MILES_RADIUS)
          .sort((a, b) => (a._dist ?? 999) - (b._dist ?? 999))
      }
      setQueue(jobs)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function acceptJob(id) {
    setActing(id)
    try {
      await api.patch('/bookings/' + id + '/status', { status: 'confirmed' })
      fetchQueue(myLoc || locRef.current)
    } catch (err) {
      alert(err.message)
    } finally {
      setActing(null)
    }
  }

  function declineJob(id) {
    setQueue(q => q.filter(b => b.id !== id))
  }

  return (
    <Layout>
      <div className="page-header flex items-end justify-between">
        <div>
          <h2 className="page-title">Job Queue</h2>
          <p className="page-sub">
            {myLoc
              ? 'Showing jobs within ' + MILES_RADIUS + ' miles of your location.'
              : locDenied
                ? 'Location unavailable — showing all pending jobs.'
                : 'Detecting your location...'}
          </p>
        </div>
        {queue.length > 0 && (
          <span className="badge text-sm px-3 py-1 text-accent border-accent/30"
            style={{ backgroundColor: 'rgba(201,168,76,0.1)' }}>
            {queue.length} pending
          </span>
        )}
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="shimmer h-28 w-full rounded-xl" />)}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && queue.length === 0 && (
        <div className="card text-center py-14 text-text-muted animate-fade-up">
          <p className="text-3xl mb-3">✅</p>
          <p className="text-sm">No pending jobs in your area.</p>
        </div>
      )}

      <div className="space-y-3">
        {queue.map((b, i) => (
          <div key={b.id} className="card" style={{ animationDelay: i * 60 + 'ms' }}>
            <div className="flex items-start justify-between gap-6">
              <div className="space-y-1.5 flex-1">
                <p className="font-semibold text-text-primary">
                  {b.cars_metadata?.make} {b.cars_metadata?.model}
                  <span className="font-normal text-text-muted text-sm"> &middot; {b.cars_metadata?.year}</span>
                </p>
                <p className="text-sm text-text-muted">{b.services?.name}</p>
                <p className="text-xs text-text-dim">{fmt(b.scheduled_at)}</p>
                {b._dist !== null && b._dist !== undefined && (
                  <p className="text-xs font-medium flex items-center gap-1"
                    style={{ color: b._dist < 5 ? '#C9A84C' : '#6B6B6B' }}>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {b._dist.toFixed(1)} miles away
                  </p>
                )}
                {(!b.location_lat || !b.location_lng) && (
                  <p className="text-xs text-text-dim">No location set</p>
                )}
              </div>

              <div className="flex flex-col items-end gap-3">
                <p className="text-xl font-bold text-accent">£{Number(b.final_price).toFixed(2)}</p>
                <div className="flex gap-2">
                  <button onClick={() => declineJob(b.id)}
                    className="btn-secondary text-xs px-3 py-1.5"
                    disabled={acting === b.id}>
                    Decline
                  </button>
                  <button onClick={() => acceptJob(b.id)}
                    className="btn-primary text-xs px-4 py-1.5"
                    disabled={acting === b.id}>
                    {acting === b.id ? '...' : 'Accept Job'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
