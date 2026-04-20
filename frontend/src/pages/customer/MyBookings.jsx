import { useState, useEffect, useRef } from 'react'
import Layout from '../../components/Layout'
import { api } from '../../api/client'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../components/Toast'

const STATUS_STYLE = {
  pending:     'bg-amber-50  text-amber-600  border-amber-200',
  confirmed:   'bg-sky-50    text-sky-600    border-sky-200',
  in_progress: 'bg-violet-50 text-violet-600 border-violet-200',
  completed:   'bg-emerald-50 text-emerald-600 border-emerald-200',
  cancelled:   'bg-neutral-100 text-neutral-500 border-neutral-200',
}

function fmt(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          style={{ transition: 'transform 0.2s cubic-bezier(0.4,0,0.2,1)' }}
          className="active:scale-90">
          <svg className="w-8 h-8" viewBox="0 0 24 24"
            fill={(hovered || value) >= star ? '#C9A84C' : 'none'}
            stroke={(hovered || value) >= star ? '#C9A84C' : '#D3D3D3'}
            strokeWidth="1.5">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

function ReviewModal({ booking, onClose, onSubmit }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!rating) return
    setSaving(true)
    try {
      await api.post('/bookings/' + booking.id + '/review', { rating, comment })
      onSubmit()
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl border border-border-light shadow-medium w-full max-w-md animate-fade-up relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: 'linear-gradient(90deg,transparent,#C9A84C 40%,#D4B86A 60%,transparent)' }} />
        <div className="p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-text-primary">Service Feedback</h3>
            <p className="text-sm text-text-muted mt-0.5">
              How was your {booking.services?.name} for {booking.cars_metadata?.make} {booking.cars_metadata?.model}?
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label mb-3">Your Rating</label>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div>
              <label className="form-label">Comments (optional)</label>
              <textarea className="form-input resize-none" rows={3}
                placeholder="Tell us about your experience..."
                value={comment} onChange={e => setComment(e.target.value)} />
            </div>
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">Skip</button>
              <button type="submit" className="btn-primary flex-1" disabled={!rating || saving}>
                {saving ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function MyBookings() {
  const { user } = useAuth()
  const { push } = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviewBooking, setReviewBooking] = useState(null)
  const prevStatusRef = useRef({})

  async function fetchBookings() {
    try {
      const data = await api.get('/bookings/my')
      setBookings(data.bookings)
      // Seed previous statuses on first load
      if (Object.keys(prevStatusRef.current).length === 0) {
        const map = {}
        data.bookings.forEach(b => { map[b.id] = b.status })
        prevStatusRef.current = map
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBookings() }, [])

  // Supabase Realtime subscription
  useEffect(() => {
    if (!user) return
    const channel = supabase
      .channel('my-bookings-' + user.id)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'bookings',
        filter: 'customer_id=eq.' + user.id,
      }, payload => {
        const updated = payload.new
        const prev = prevStatusRef.current[updated.id]
        if (prev && prev !== updated.status) {
          // Toast messages per transition
          if (updated.status === 'confirmed') {
            push('Valeter is on the way!', 'success')
          } else if (updated.status === 'in_progress') {
            push('Your car wash is now In Progress!', 'info')
          } else if (updated.status === 'completed') {
            push('Service completed! How was it?', 'star')
          }
          prevStatusRef.current[updated.id] = updated.status
        }
        fetchBookings()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [user])

  async function cancelBooking(id) {
    try {
      await api.patch('/bookings/' + id + '/status', { status: 'cancelled' })
      fetchBookings()
    } catch (err) {
      alert(err.message)
    }
  }

  function handleReviewSubmitted() {
    setReviewBooking(null)
    push('Thank you for your feedback!', 'star')
    fetchBookings()
  }

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">My Bookings</h2>
        <p className="page-sub">Your active and past service requests — updates in real time.</p>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="shimmer h-24 w-full" style={{ animationDelay: i * 100 + 'ms' }} />
          ))}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && bookings.length === 0 && (
        <div className="card text-center py-14 text-text-muted animate-fade-up">
          <p className="text-3xl mb-3">📋</p>
          <p className="text-sm">No bookings yet.</p>
          <a href="/customer/identify"
            className="text-accent text-sm mt-2 inline-block"
            style={{ transition: 'color 0.3s' }}>
            Book your first service
          </a>
        </div>
      )}

      <div className="space-y-3">
        {bookings.map((b, i) => (
          <div key={b.id} className="card" style={{ animationDelay: i * 60 + 'ms' }}>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-semibold text-text-primary">
                  {b.cars_metadata?.make} {b.cars_metadata?.model}
                  <span className="font-normal text-text-muted text-sm"> &middot; {b.cars_metadata?.year}</span>
                </p>
                <p className="text-sm text-text-muted">{b.services?.name}</p>
                <p className="text-xs text-text-dim flex items-center gap-1.5">
                  <ClockIcon /> {fmt(b.scheduled_at)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2.5">
                <span className={'badge ' + (STATUS_STYLE[b.status] || '') + ' capitalize'}>
                  {b.status.replace('_', ' ')}
                </span>
                <p className="text-base font-bold text-accent">
                  £{Number(b.final_price).toFixed(2)}
                </p>
                {b.status === 'pending' && (
                  <button onClick={() => cancelBooking(b.id)}
                    className="text-xs text-text-muted hover:text-red-500"
                    style={{ transition: 'color 0.3s cubic-bezier(0.4,0,0.2,1)' }}>
                    Cancel
                  </button>
                )}
                {b.status === 'completed' && (
                  <button onClick={() => setReviewBooking(b)}
                    className="text-xs text-accent hover:text-accent-hover flex items-center gap-1"
                    style={{ transition: 'color 0.3s' }}>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    Rate Service
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {reviewBooking && (
        <ReviewModal
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onSubmit={handleReviewSubmitted}
        />
      )}
    </Layout>
  )
}

function ClockIcon() {
  return (
    <svg className="w-3 h-3 inline" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 6v6l4 2" />
    </svg>
  )
}
