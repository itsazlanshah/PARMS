import { useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import RecentActivity from '../components/RecentActivity.jsx'
import ReviewOverview from '../components/ReviewOverview.jsx'
import DashboardLayout from '../components/DashboardLayout.jsx'
import StatCards from '../components/StatCards.jsx'
import UpcomingReviews from '../components/UpcomingReviews.jsx'
import CommitteeDashboard from '../../assigned-reviews/components/CommitteeDashboard.jsx'
import { USER_ROLES } from '../../../utils/permissions.js'
import {
  COLLECTION_KEYS,
  DASHBOARD_DATA_CHANGE_EVENT,
  getDashboardData,
} from '../services/dashboardService.js'

function AdministrativeDashboard({ user }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [dashboardData, setDashboardData] = useState(() => getDashboardData())
  const greetingName = user.role === 'Administrator' ? 'Admin' : user.name

  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  useEffect(() => {
    function refreshDashboard(event) {
      const changedKey = event.type === 'storage' ? event.key : event.detail?.key
      if (Object.values(COLLECTION_KEYS).includes(changedKey)) {
        setDashboardData(getDashboardData())
      }
    }

    window.addEventListener(DASHBOARD_DATA_CHANGE_EVENT, refreshDashboard)
    window.addEventListener('storage', refreshDashboard)
    return () => {
      window.removeEventListener(DASHBOARD_DATA_CHANGE_EVENT, refreshDashboard)
      window.removeEventListener('storage', refreshDashboard)
    }
  }, [])

  return (
    <DashboardLayout
      notifications={dashboardData.notifications}
      onSearchChange={setSearchQuery}
      searchQuery={searchQuery}
      title="Dashboard"
    >
      <section aria-labelledby="welcome-heading" className="welcome-section">
        <div>
          <h2 id="welcome-heading">Welcome back, {greetingName}</h2>
          <p>Here&apos;s an overview of postgraduate academic reviews.</p>
        </div>
        <div className="current-date">
          <span aria-hidden="true" className="date-icon">
            <span />
          </span>
          <time>{today}</time>
        </div>
      </section>

      {dashboardData.errors.length > 0 ? (
        <p className="dashboard-data-warning" role="status">
          Some dashboard data is unavailable ({dashboardData.errors.join(', ')}). Related totals
          are hidden rather than estimated.
        </p>
      ) : null}

      <StatCards stats={dashboardData.stats} />

      <div className="overview-grid">
        <ReviewOverview reviewStatusData={dashboardData.reviewStatusData} />
        <RecentActivity activities={dashboardData.recentActivities} />
      </div>

      <UpcomingReviews reviews={dashboardData.upcomingReviews} searchQuery={searchQuery} />
    </DashboardLayout>
  )
}

function DashboardPage() {
  const { user } = useAuth()

  if (user.role === USER_ROLES.COMMITTEE_MEMBER) {
    return <CommitteeDashboard />
  }

  return <AdministrativeDashboard user={user} />
}

export default DashboardPage
