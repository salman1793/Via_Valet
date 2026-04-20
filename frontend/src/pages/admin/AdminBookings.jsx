import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'
import { api } from '../../api/client'

const STATUSES = ['pending','confirmed','in_progress','completed','cancelled']

const STATUS_STYLE = {
  pending:     'bg-amber-50  text-amber-600  border-amber-200',
  confirmed:   'bg-sky-50    text-sky-600    border-sky-200',
  in_progress: 'bg-violet-50 text-violet-600 border-violet-200',
  completed:   'bg-emerald-50 text-emerald-600 border-emerald-200',
  cancelled:   'bg-neutral-100 text-neutral-500 border-neutral-200',
}

function fmt(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [updating, setUpdating] = useState(null)

  async function fetchBookings() {
    try {
      const data = await api.get('/admin/bookings')
      setBookings(data.bookings)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBookings() }, [])

  async function changeStatus(id, status) {
    setUpdating(id)
    try {
      await api.patch(`/bookings/${id}/status`, { status })
      fetchBookings()
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">All Bookings</h2>
        <p className="page-sub">Platform-wide booking management and status control.</p>
      </div>

      {loading && (
        <div className="space-y-2 mt-2">
          {[1,2,3,4,5].map(i => <div key={i} className="shimmer h-12 w-full" />)}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && (
        <div className="card-flat overflow-hidden animate-fade-up">
          <table className="vv-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Service</th>
                <th>Price</th>
                <th>Scheduled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id}>
                  <td className="font-semibold text-text-primary">
                    {b.cars_metadata?.make} {b.cars_metadata?.model}
                  </td>
                  <td className="text-text-muted">{b.services?.name}</td>
                  <td className="font-bold text-accent">£{Number(b.final_price).toFixed(2)}</td>
                  <td className="text-text-muted text-xs">{fmt(b.scheduled_at)}</td>
                  <td>
                    {updating === b.id ? (
                      <span className="text-xs text-text-muted">Updating…</span>
                    ) : (
                      <select
                        value={b.status}
                        onChange={e => changeStatus(b.id, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border
                                    bg-transparent cursor-pointer capitalize
                                    transition-all duration-200
                                    ${STATUS_STYLE[b.status] || ''}`}
                        style={{ outline: 'none' }}
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s} className="bg-white text-text-primary capitalize">
                            {s.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-text-muted py-10">
                    No bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  )
}
