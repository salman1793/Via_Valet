import { useState, useEffect, lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { api } from '../../api/client'

const LocationMap = lazy(() => import('../../components/LocationMap'))

const TIME_SLOTS = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00']
const DEFAULT_POS = [51.505, -0.09]

export default function BookService() {
  const navigate = useNavigate()
  const [car, setCar]         = useState(null)
  const [serviceId, setServiceId] = useState(null)
  const [date, setDate]       = useState('')
  const [time, setTime]       = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError]     = useState('')
  const [markerPos, setMarkerPos] = useState(DEFAULT_POS)
  const [locReady, setLocReady]   = useState(false)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    const storedCar = localStorage.getItem('vv_car')
    const storedSvc = localStorage.getItem('vv_service')
    if (!storedCar || !storedSvc) {
      navigate('/customer/identify')
      return
    }
    setCar(JSON.parse(storedCar))
    setServiceId(storedSvc)

    // Request GPS — update marker if granted
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setMarkerPos([pos.coords.latitude, pos.coords.longitude])
          setLocReady(true)
        },
        () => setLocReady(true)   // denied — use default
      )
    } else {
      setLocReady(true)
    }
  }, [navigate])

  async function handleBook(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const scheduled_at = new Date(`${date}T${time}:00`).toISOString()
      const data = await api.post('/bookings', {
        car_id:       car.id,
        service_id:   parseInt(serviceId),
        scheduled_at,
        location_lat: markerPos[0],
        location_lng: markerPos[1],
      })
      setSuccess(data.booking)
      localStorage.removeItem('vv_car')
      localStorage.removeItem('vv_service')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!car) {
    return (
      <Layout>
        <div className="flex items-center gap-3 text-text-muted mt-20 justify-center">
          <span className="w-5 h-5 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
          <span className="text-sm">Loading booking details...</span>
        </div>
      </Layout>
    )
  }

  if (success) {
    return (
      <Layout>
        <div className="max-w-lg animate-fade-up">
          <div className="card text-center py-12 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px]"
              style={{ background: 'linear-gradient(90deg,transparent,#C9A84C 40%,#D4B86A 60%,transparent)' }} />
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto"
              style={{ background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.3)', boxShadow: '0 4px 15px rgba(201,168,76,0.15)' }}>
              <svg className="w-7 h-7 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-text-primary">Booking Confirmed</h3>
            <p className="text-sm text-text-muted">
              Your booking is pending valeter assignment.<br />
              Ref: <span className="font-mono text-xs text-accent px-2 py-0.5 rounded"
                style={{ backgroundColor: 'rgba(201,168,76,0.1)' }}>{success.id?.slice(0, 8)}...</span>
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button onClick={() => navigate('/customer/bookings')} className="btn-primary">View Bookings</button>
              <button onClick={() => navigate('/customer/identify')} className="btn-secondary">Book Another</button>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Book a Service</h2>
        <p className="page-sub">Set your wash location, then choose a date and time.</p>
      </div>

      <div className="max-w-xl space-y-4">

        {/* Vehicle summary */}
        <div className="card grid grid-cols-2 gap-4 text-sm py-4">
          <div>
            <p className="form-label mb-1">Vehicle</p>
            <p className="font-semibold text-text-primary">{car.make} {car.model}</p>
          </div>
          <div>
            <p className="form-label mb-1">Year</p>
            <p className="font-semibold text-text-primary">{car.year}</p>
          </div>
        </div>

        {/* Location Map */}
        <div className="card">
          <p className="form-label mb-1">Set Wash Location</p>
          <p className="text-xs text-text-muted mb-3">Drag the gold pin or click anywhere on the map.</p>
          <div className="rounded-xl overflow-hidden border border-border-light" style={{ height: '260px' }}>
            {locReady ? (
              <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center bg-bg-elevated">
                  <span className="w-5 h-5 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
                </div>
              }>
                <LocationMap position={markerPos} onMove={setMarkerPos} />
              </Suspense>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-bg-elevated">
                <span className="w-5 h-5 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
              </div>
            )}
          </div>
          <p className="text-[11px] text-text-muted mt-2">
            Location: {markerPos[0].toFixed(5)}, {markerPos[1].toFixed(5)}
          </p>
        </div>

        {/* Date + Time */}
        <form onSubmit={handleBook} className="card space-y-6">
          <div>
            <label className="form-label">Select date</label>
            <input type="date" className="form-input" min={today}
              value={date} onChange={e => setDate(e.target.value)} required />
          </div>

          <div>
            <label className="form-label">Select time slot</label>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map(t => (
                <button key={t} type="button" onClick={() => setTime(t)}
                  className={'py-2.5 rounded-lg border text-sm font-medium active:scale-[0.97] ' +
                    (time === t
                      ? 'text-accent shadow-gold'
                      : 'bg-bg-elevated border-border-light text-text-muted hover:border-border-medium hover:text-text-primary')}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                    ...(time === t ? { borderColor: '#C9A84C', backgroundColor: 'rgba(201,168,76,0.08)' } : {}),
                  }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="alert-error"><p className="text-sm text-text-primary">{error}</p></div>}

          <button type="submit" className="btn-primary w-full" disabled={!date || !time || loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Confirming...
              </span>
            ) : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </Layout>
  )
}
