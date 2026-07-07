import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

// Guards a route to logged-in users, optionally restricted to specific roles.
export function Protected({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={dashboardFor(user.role)} replace />
  return children
}

export function dashboardFor(role) {
  if (role === 'doctor') return '/doctor'
  if (role === 'admin') return '/admin'
  return '/patient'
}
