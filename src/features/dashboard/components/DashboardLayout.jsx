import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../../hooks/useAuth.js'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'
import '../styles/dashboard.css'
import '../../../styles/interface-polish.css'

function DashboardLayout({
  children,
  notifications = [],
  onSearchChange,
  searchQuery,
  showDashboardActions = true,
  title,
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="dashboard-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        userRole={user.role}
      />
      <div className="dashboard-main">
        <Topbar
          isNotificationsOpen={isNotificationsOpen}
          notifications={notifications}
          onLogout={handleLogout}
          onNotificationToggle={() => setIsNotificationsOpen((open) => !open)}
          onSearchChange={onSearchChange}
          onSidebarOpen={() => setIsSidebarOpen(true)}
          searchQuery={searchQuery}
          showDashboardActions={showDashboardActions}
          title={title}
          user={user}
        />
        <main className="dashboard-workspace">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
