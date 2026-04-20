import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'
import { api } from '../../api/client'

// Role badges — gold for admin, muted for others
const ROLE_STYLE = {
  admin:    'border text-accent bg-accent/8 border-accent/30',
  valeter:  'border text-text-secondary bg-bg-elevated border-border-medium',
  customer: 'border text-text-muted bg-bg-elevated border-border-light',
}

function fmt(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export default function Users() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [filter, setFilter]   = useState('all')

  useEffect(() => {
    api.get('/admin/users')
      .then(d => setUsers(d.users))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? users : users.filter(u => u.role === filter)

  return (
    <Layout>
      <div className="page-header flex items-end justify-between">
        <div>
          <h2 className="page-title">Users</h2>
          <p className="page-sub">All registered accounts on the platform.</p>
        </div>
        <div className="flex gap-1.5">
          {['all', 'customer', 'valeter', 'admin'].map(r => (
            <button key={r} onClick={() => setFilter(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize
                                active:scale-[0.97]
                                ${filter === r
                                  ? 'text-white shadow-gold'
                                  : 'bg-bg-secondary border border-border-light text-text-muted hover:border-accent/40 hover:text-text-primary'
                                }`}
                    style={{
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      ...(filter === r
                        ? { background: 'linear-gradient(135deg, #C9A84C, #B89640)' }
                        : {}),
                    }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="space-y-2 mt-6">
          {[1,2,3,4].map(i => <div key={i} className="shimmer h-12 w-full" />)}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && (
        <div className="card-flat overflow-hidden animate-fade-up">
          <table className="vv-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td className="text-text-primary font-medium">{u.email}</td>
                  <td>
                    <span className={`badge capitalize ${ROLE_STYLE[u.role] || ''}`}>{u.role}</span>
                  </td>
                  <td className="text-text-muted text-xs">{fmt(u.created_at)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-text-muted py-10">
                    No users found.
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
