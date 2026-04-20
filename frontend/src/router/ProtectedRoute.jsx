import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()

  if (loading) return null

  if (!user) return <Navigate to="/login" replace />

  if (role && user.role !== role) {
    const redirect = { admin: '/admin', valeter: '/valeter', customer: '/customer' }
    return <Navigate to={redirect[user.role] || '/login'} replace />
  }

  return <Outlet />
}
