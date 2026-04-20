import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'
import { api } from '../../api/client'

const STEPS = ['confirmed', 'in_progress', 'completed']
const STEP_LABEL = { confirmed: 'Confirmed', in_progress: 'In Progress', completed: 'Completed' }
const NEXT_STATUS = {
  confirmed:   { label: 'Start Job →',     next: 'in_progress' },
  in_progress: { label: 'Mark Complete ✓', next: 'completed'  },
}

function fmt(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function ActiveJobs() {
  const [jobs, setJobs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [acting, setActing]   = useState(null)

  async function fetchJobs() {
    try {
      const data = await api.get('/bookings/my')
      setJobs(data.bookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled'))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchJobs() }, [])

  async function advance(id, nextStatus) {
    setActing(id)
    try {
      await api.patch(`/bookings/${id}/status`, { status: nextStatus })
      fetchJobs()
    } catch (err) {
      alert(err.message)
    } finally {
      setActing(null)
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Active Jobs</h2>
        <p className="page-sub">Your confirmed and in-progress bookings.</p>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1,2].map(i => <div key={i} className="shimmer h-40 w-full rounded-xl" />)}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && jobs.length === 0 && (
        <div className="card text-center py-14 text-text-muted animate-fade-up">
          <p className="text-3xl mb-3">🏎️</p>
          <p className="text-sm">No active jobs.</p>
          <a href="/valeter/queue"
             className="text-accent text-sm mt-2 inline-block
                        transition-colors duration-300 hover:text-accent-hover hover:underline">
            Browse job queue →
          </a>
        </div>
      )}

      <div className="space-y-5">
        {jobs.map((b, i) => {
          const currentIdx = STEPS.indexOf(b.status)
          const nextAction = NEXT_STATUS[b.status]

          return (
            <div key={b.id} className="card space-y-5" style={{ animationDelay: `${i * 60}ms` }}>
              {/* Job header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="font-semibold text-text-primary">
                    {b.cars_metadata?.make} {b.cars_metadata?.model}
                    <span className="font-normal text-text-muted text-sm"> · {b.cars_metadata?.year}</span>
                  </p>
                  <p className="text-sm text-text-muted">{b.services?.name}</p>
                  <p className="text-xs text-text-dim">{fmt(b.scheduled_at)}</p>
                </div>
                <p className="text-xl font-bold text-accent">£{Number(b.final_price).toFixed(2)}</p>
              </div>

              {/* Gold progress tracker */}
              <div className="flex items-center">
                {STEPS.map((step, idx) => {
                  const done    = idx <= currentIdx
                  const current = idx === currentIdx
                  return (
                    <div key={step} className="flex items-center flex-1 last:flex-none">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center
                                        text-xs font-bold`}
                             style={{
                               transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                               borderColor: done ? '#C9A84C' : '#D3D3D3',
                               backgroundColor: done ? '#C9A84C' : '#F5F5F3',
                               color: done ? '#FFFFFF' : '#9B9B9B',
                               boxShadow: current ? '0 0 0 3px rgba(201,168,76,0.2)' : 'none',
                               transform: current ? 'scale(1.1)' : 'scale(1)',
                             }}>
                          {done && !current
                            ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                              </svg>
                            : idx + 1
                          }
                        </div>
                        <span className="text-[10px] mt-1.5 font-medium whitespace-nowrap"
                              style={{
                                transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                color: current ? '#C9A84C' : done ? '#6B6B6B' : '#9B9B9B',
                              }}>
                          {STEP_LABEL[step]}
                        </span>
                      </div>
                      {idx < STEPS.length - 1 && (
                        <div className="h-0.5 flex-1 mx-2 mb-5 rounded-full"
                             style={{
                               transition: 'background-color 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                               backgroundColor: idx < currentIdx ? '#C9A84C' : '#D3D3D3',
                             }} />
                      )}
                    </div>
                  )
                })}
              </div>

              {nextAction && (
                <button onClick={() => advance(b.id, nextAction.next)}
                        className="btn-primary w-full"
                        disabled={acting === b.id}>
                  {acting === b.id ? 'Updating…' : nextAction.label}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </Layout>
  )
}
