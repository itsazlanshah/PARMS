import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import LoginPage from '../../features/auth/pages/LoginPage.jsx'
import DashboardPage from '../../features/dashboard/pages/DashboardPage.jsx'
import StudentsPage from '../../features/students/pages/StudentsPage.jsx'
import SupervisorsPage from '../../features/supervisors/pages/SupervisorsPage.jsx'
import ReviewsPage from '../../features/reviews/pages/ReviewsPage.jsx'
import AssignedReviewsPage from '../../features/assigned-reviews/pages/AssignedReviewsPage.jsx'
import FeedbackPage from '../../features/feedback/pages/FeedbackPage.jsx'
import OutcomesPage from '../../features/outcomes/pages/OutcomesPage.jsx'
import ReportsPage from '../../features/reports/pages/ReportsPage.jsx'
import UsersPage from '../../features/users/pages/UsersPage.jsx'
import SettingsPage from '../../features/settings/pages/SettingsPage.jsx'
import ProtectedRoute from '../components/ProtectedRoute.jsx'

function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate replace to={user ? '/dashboard' : '/login'} />
}

function LoginRoute() {
  const { user } = useAuth()
  return user ? <Navigate replace to="/dashboard" /> : <LoginPage />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginRoute />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/students"
        element={
          <ProtectedRoute>
            <StudentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/supervisors"
        element={
          <ProtectedRoute>
            <SupervisorsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reviews"
        element={
          <ProtectedRoute>
            <ReviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assigned-reviews"
        element={
          <ProtectedRoute>
            <AssignedReviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/feedback"
        element={
          <ProtectedRoute>
            <FeedbackPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/outcomes"
        element={
          <ProtectedRoute>
            <OutcomesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <UsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

export default AppRoutes