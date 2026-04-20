import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { api } from '../../api/client'
import { SERVICES, LUXURY_LABEL, MULTIPLIERS } from '../../lib/pricing'

// Gold for ultra, muted progression for lower tiers
const MULT_STYLE = {
  1: 'text-text-muted',
  2: 'text-text-secondary',
  3: 'text-accent font-semibold',
}

export default function GetQuote() {
  const navigate = useNavigate()
  const [car, setCar]               = useState(null)
  const [serviceId, setServiceId]   = useState(null)
  const [quote, setQuote]           = useState(null)
  const [loading, setLoading]       = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('vv_car')
    if (stored) setCar(JSON.parse(stored))
    else navigate('/customer/identify')
  }, [navigate])

  const fetchQuote = useCallback(async (cid, sid) => {
    if (!cid || !sid) { setQuote(null); return }
    setLoading(true)
    try {
      const data = await api.get(`/calculate-quote?car_id=${cid}&service_id=${sid}`)
      setQuote(data)
    } catch {
      setQuote(null)
    } finally {
      setLoading(false)
    }
  }, [])

  function handleServiceSelect(id) {
    setServiceId(id)
    fetchQuote(car?.id, id)
  }

  function proceedToBook() {
    localStorage.setItem('vv_service', serviceId)
    navigate('/customer/book')
  }

  if (!car) return null

  const multiplier = MULTIPLIERS[car.luxury_level] || 1.0

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Get a Quote</h2>
        <p className="page-sub">
          Select a service — your personalised price updates instantly.
        </p>
      </div>

      <div className="max-w-xl space-y-4">

        {/* ── Vehicle summary ─────────────────────────────── */}
        <div className="card flex items-center justify-between gap-4 py-4">
          <div>
            <p className="form-label mb-1">Your vehicle</p>
            <p className="font-bold text-text-primary">{car.make} {car.model}</p>
            <p className="text-sm text-text-muted mt-0.5">
              {car.year} · {car.body_type} ·{' '}
              <span className={MULT_STYLE[car.luxury_level]}>
                {LUXURY_LABEL[car.luxury_level]} ({multiplier}×)
              </span>
            </p>
          </div>
          <button
            onClick={() => navigate('/customer/identify')}
            className="text-xs text-text-muted hover:text-accent flex-shrink-0"
            style={{ transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
          >
            Change →
          </button>
        </div>

        {/* ── Service grid + live pricing ──────────────────── */}
        <div className="card space-y-5">
          <div>
            <label className="form-label">Select service</label>
            <div className="grid grid-cols-2 gap-2">
              {SERVICES.map(s => {
                const previewTotal = (s.base_price * multiplier).toFixed(2)
                const isActive     = String(serviceId) === String(s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleServiceSelect(String(s.id))}
                    className={`relative text-left p-4 rounded-xl border
                                active:scale-[0.98]
                                ${isActive
                                  ? 'shadow-gold'
                                  : 'border-border-light bg-bg-elevated hover:border-border-medium'
                                }`}
                    style={{
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      ...(isActive
                        ? { borderColor: '#C9A84C', backgroundColor: 'rgba(201,168,76,0.06)' }
                        : {}),
                    }}
                  >
                    {isActive && (
                      <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-accent" />
                    )}
                    <p className={`font-semibold text-sm ${isActive ? 'text-accent' : 'text-text-primary'}`}>
                      {s.name}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5">{s.desc}</p>

                    <div className="mt-2.5 pt-2.5 border-t border-border-light">
                      <p className="text-[10px] text-text-muted uppercase tracking-wider">Your price</p>
                      <p className={`text-base font-bold mt-0.5
                                    ${isActive ? 'text-accent' : 'text-text-muted'}`}>
                        £{previewTotal}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Price Summary ─────────────────────────────── */}
          {(serviceId || loading) && (
            <div className="rounded-xl border overflow-hidden"
                 style={{
                   transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                   borderColor: quote ? 'rgba(201,168,76,0.35)' : '#D3D3D3',
                   backgroundColor: quote ? 'rgba(201,168,76,0.04)' : '#F5F5F3',
                 }}>
              {/* Gold top accent */}
              {quote && (
                <div className="h-[2px]"
                     style={{ background: 'linear-gradient(90deg, transparent, #C9A84C 40%, #D4B86A 60%, transparent)' }} />
              )}

              <div className="p-4">
                <p className="form-label mb-3">Price Summary</p>

                {loading ? (
                  <div className="space-y-2 py-1">
                    <div className="shimmer h-4 w-3/4" />
                    <div className="shimmer h-4 w-1/2" />
                    <div className="shimmer h-6 w-1/3 mt-3" />
                  </div>
                ) : quote ? (
                  <div className="space-y-2 text-sm animate-fade-in">
                    <div className="flex justify-between text-text-muted">
                      <span>Base price</span>
                      <span>£{quote.pricing.base_price}</span>
                    </div>
                    <div className="flex justify-between text-text-muted">
                      <span>
                        Luxury multiplier
                        <span className="ml-1">({quote.car.luxury_label})</span>
                      </span>
                      <span className={MULT_STYLE[car.luxury_level]}>
                        ×{quote.pricing.multiplier}
                      </span>
                    </div>
                    <div className="h-px bg-border-light" />
                    <div className="flex justify-between items-baseline">
                      <span className="font-semibold text-text-primary text-base">Total</span>
                      <span className="text-2xl font-bold text-accent">
                        £{quote.pricing.total_price}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          <button
            onClick={proceedToBook}
            className="btn-primary w-full"
            disabled={!quote || loading}
          >
            Book This Service →
          </button>
        </div>
      </div>
    </Layout>
  )
}
