import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { canAccessRoute, getDefaultRouteForRole } from '../../utils/permissions.js'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate replace state={{ from: location }} to="/login" />
  }

  if (!canAccessRoute(user.role, location.pathname)) {
    return <Navigate replace to={getDefaultRouteForRole(user.role)} />
  }

  return children
}

export default ProtectedRoute
