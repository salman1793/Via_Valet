import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'
import { api } from '../../api/client'

const STATS_CONFIG = [
  { key: 'total_users',    label: 'Total Users',    sub: 'Registered accounts',  icon: UsersIcon,   color: '#6B6B6B' },
  { key: 'total_valeters', label: 'Active Valeters', sub: 'Service providers',    icon: WrenchIcon,  color: '#8A8A8A' },
  { key: 'total_bookings', label: 'Total Bookings',  sub: 'All time',             icon: BookingIcon, color: '#9B9B9B' },
  { key: 'total_revenue',  label: 'Revenue Earned',  sub: 'From completed jobs',  icon: PoundIcon,   color: '#C9A84C', prefix: '£', isGold: true },
]

export default function Overview() {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    api.get('/admin/stats')
      .then(d => setStats(d))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Overview</h2>
        <p className="page-sub">Platform-wide statistics at a glance.</p>
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="shimmer h-36 rounded-xl" style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS_CONFIG.map(({ key, label, sub, icon: Icon, color, prefix, isGold }, i) => (
            <div key={key}
                 className="stat-card"
                 style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <Icon color={color} />
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{
                        color,
                        backgroundColor: isGold ? 'rgba(201,168,76,0.1)' : 'rgba(0,0,0,0.05)',
                      }}>
                  live
                </span>
              </div>
              <p className="text-3xl font-bold" style={{ color }}>
                {prefix || ''}{key === 'total_revenue'
                  ? Number(stats[key]).toFixed(2)
                  : stats[key]}
              </p>
              <p className="text-xs text-text-primary mt-2 font-medium">{label}</p>
              <p className="text-[11px] text-text-muted mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      )}
    </Layout>
  )
}

function UsersIcon({ color }) {
  return (
    <svg className="w-5 h-5" fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path strokeLinecap="round" d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
    </svg>
  )
}
function WrenchIcon({ color }) {
  return (
    <svg className="w-5 h-5" fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
    </svg>
  )
}
function BookingIcon({ color }) {
  return (
    <svg className="w-5 h-5" fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18"/>
    </svg>
  )
}
function PoundIcon({ color }) {
  return (
    <svg className="w-5 h-5" fill="none" stroke={color} strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 7a3 3 0 016 0v1a3 3 0 01-3 3H6m0 0h9m-9 0v2m0 0h9M6 17h12"/>
    </svg>
  )
}
