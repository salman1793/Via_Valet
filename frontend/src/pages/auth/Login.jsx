import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]   = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.post('/auth/login', form)
      login(data.token, data.user)
      const map = { admin: '/admin', valeter: '/valeter', customer: '/customer' }
      navigate(map[data.user.role] || '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4"
         style={{
           backgroundImage: `
             radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.06) 0%, transparent 55%),
             radial-gradient(ellipse at 80% 20%, rgba(201,168,76,0.04) 0%, transparent 50%)
           `
         }}>

      <div className="w-full max-w-sm animate-fade-up">
        {/* Logo mark */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
               style={{
                 background: 'linear-gradient(135deg, #C9A84C, #B89640)',
                 boxShadow: '0 8px 25px rgba(201,168,76,0.30)',
               }}>
            <span className="text-white text-2xl font-black tracking-tighter">V</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Via Valet</h1>
          <p className="text-xs text-text-muted uppercase tracking-[0.2em] mt-1">Luxury Car Wash</p>
        </div>

        {/* Card */}
        <div className="bg-bg-secondary border border-border-light rounded-2xl p-7 shadow-card
                        relative overflow-hidden">
          {/* Gold top accent */}
          <div className="absolute top-0 left-6 right-6 h-px"
               style={{ background: 'linear-gradient(90deg, transparent, rgba(201,168,76,0.5), transparent)' }} />

          <h2 className="text-base font-semibold text-text-primary mb-6">Welcome back</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Email address</label>
              <input type="email" className="form-input" placeholder="you@example.com"
                     value={form.email}
                     onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                     required />
            </div>

            <div>
              <label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="••••••••"
                     value={form.password}
                     onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                     required />
            </div>

            {error && (
              <div className="alert-error animate-fade-up">
                <p className="text-sm text-text-primary">{error}</p>
              </div>
            )}

            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
              {loading ? <ShimmerLoader text="Signing in…" /> : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-text-muted mt-5">
          No account?{' '}
          <Link to="/signup" className="text-accent font-medium
                                        transition-colors duration-300 hover:text-accent-hover hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}

function ShimmerLoader({ text }) {
  return (
    <span className="flex items-center gap-2">
      <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
      {text}
    </span>
  )
}
