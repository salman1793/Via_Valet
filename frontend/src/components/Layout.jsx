import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const NAV = {
  customer: [
    { to: '/customer/identify', label: 'Identify Car',  icon: SearchIcon },
    { to: '/customer/quote',    label: 'Get a Quote',   icon: TagIcon    },
    { to: '/customer/book',     label: 'Book Service',  icon: CalendarIcon },
    { to: '/customer/bookings', label: 'My Bookings',   icon: ListIcon   },
  ],
  valeter: [
    { to: '/valeter/queue',  label: 'Job Queue',   icon: BriefcaseIcon },
    { to: '/valeter/active', label: 'Active Jobs', icon: ActivityIcon  },
  ],
  admin: [
    { to: '/admin/overview', label: 'Overview',  icon: ChartIcon },
    { to: '/admin/users',    label: 'Users',     icon: UsersIcon },
    { to: '/admin/bookings', label: 'Bookings',  icon: ListIcon  },
  ],
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = NAV[user?.role] || []

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-bg-primary overflow-hidden">

      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="w-60 flex-shrink-0 flex flex-col bg-bg-sidebar border-r border-border-light">

        {/* Logo */}
        <div className="px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                 style={{ background: 'linear-gradient(135deg, #C9A84C, #B89640)', boxShadow: '0 4px 12px rgba(201,168,76,0.35)' }}>
              <span className="text-white text-xs font-black tracking-tight">V</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-text-primary leading-none">Via Valet</h1>
              <p className="text-[9px] text-text-muted uppercase tracking-[0.18em] mt-0.5">Luxury Car Wash</p>
            </div>
          </div>
        </div>

        <div className="divider mx-4" />

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[9px] font-semibold text-text-muted uppercase tracking-[0.18em] px-3 mb-3">
            Navigation
          </p>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                 relative overflow-hidden
                 ${isActive
                   ? 'bg-white text-text-primary font-medium border border-border-light shadow-subtle'
                   : 'text-text-muted hover:text-text-primary hover:bg-white/60 border border-transparent'
                 }`
              }
              style={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                          style={{ background: 'linear-gradient(180deg, #C9A84C, #B89640)' }} />
                  )}
                  <Icon className={`w-4 h-4 flex-shrink-0
                                   ${isActive ? 'text-accent' : 'text-text-muted group-hover:text-accent'}`}
                       style={{ transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }} />
                  <span className={isActive ? 'text-text-primary' : ''}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="divider mx-4" />

        {/* User footer */}
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-bg-elevated
                            border border-border-light flex items-center justify-center
                            text-xs font-bold text-text-primary flex-shrink-0"
                 style={{ transition: 'border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
                 onMouseEnter={e => e.currentTarget.style.borderColor = '#C9A84C'}
                 onMouseLeave={e => e.currentTarget.style.borderColor = ''}>
              {user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-text-primary truncate">{user?.email}</p>
              <span className="badge text-[10px] mt-0.5 capitalize
                               border-border-light bg-bg-elevated text-text-muted">
                {user?.role}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-xs text-text-muted
                       px-1 py-1.5 rounded-lg group"
            style={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#C9A84C'; e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.06)' }}
            onMouseLeave={e => { e.currentTarget.style.color = ''; e.currentTarget.style.backgroundColor = '' }}
          >
            <LogoutIcon className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8 animate-fade-up">
          {children}
        </div>
      </main>
    </div>
  )
}

/* ── Icons ────────────────────────────────────────────────── */
function SearchIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35" strokeLinecap="round"/>
    </svg>
  )
}
function TagIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
      <circle cx="7" cy="7" r="1" fill="currentColor" stroke="none"/>
    </svg>
  )
}
function CalendarIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round"/>
    </svg>
  )
}
function ListIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>
    </svg>
  )
}
function BriefcaseIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <rect x="2" y="7" width="20" height="14" rx="2"/>
      <path strokeLinecap="round" d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
    </svg>
  )
}
function ActivityIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
function ChartIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M3 3v18h18"/><path strokeLinecap="round" d="M7 16l4-4 4 4 4-6"/>
    </svg>
  )
}
function UsersIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path strokeLinecap="round" d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
    </svg>
  )
}
function LogoutIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
    </svg>
  )
}
