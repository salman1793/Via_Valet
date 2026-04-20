import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import ProtectedRoute from './router/ProtectedRoute'

import Login       from './pages/auth/Login'
import Signup      from './pages/auth/Signup'

import IdentifyCar from './pages/customer/IdentifyCar'
import GetQuote    from './pages/customer/GetQuote'
import BookService from './pages/customer/BookService'
import MyBookings  from './pages/customer/MyBookings'

import JobQueue    from './pages/valeter/JobQueue'
import ActiveJobs  from './pages/valeter/ActiveJobs'

import Overview       from './pages/admin/Overview'
import Users          from './pages/admin/Users'
import AdminBookings  from './pages/admin/AdminBookings'

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  const map = { admin: '/admin', valeter: '/valeter', customer: '/customer' }
  return <Navigate to={map[user.role] || '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"  element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Customer */}
      <Route element={<ProtectedRoute role="customer" />}>
        <Route path="/customer"          element={<Navigate to="/customer/identify" replace />} />
        <Route path="/customer/identify" element={<IdentifyCar />} />
        <Route path="/customer/quote"    element={<GetQuote />} />
        <Route path="/customer/book"     element={<BookService />} />
        <Route path="/customer/bookings" element={<MyBookings />} />
      </Route>

      {/* Valeter */}
      <Route element={<ProtectedRoute role="valeter" />}>
        <Route path="/valeter"        element={<Navigate to="/valeter/queue" replace />} />
        <Route path="/valeter/queue"  element={<JobQueue />} />
        <Route path="/valeter/active" element={<ActiveJobs />} />
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin"           element={<Navigate to="/admin/overview" replace />} />
        <Route path="/admin/overview"  element={<Overview />} />
        <Route path="/admin/users"     element={<Users />} />
        <Route path="/admin/bookings"  element={<AdminBookings />} />
      </Route>

      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  )
}
