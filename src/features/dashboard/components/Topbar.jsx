import { Bell, ChevronRight, LogOut, Menu, Search } from 'lucide-react'
import { Link } from 'react-router'

function Topbar({
  notifications,
  isNotificationsOpen,
  onLogout,
  onNotificationToggle,
  onSearchChange,
  onSidebarOpen,
  searchQuery,
  showDashboardActions,
  title,
  user,
}) {
  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')

  return (
    <header className="dashboard-topbar">
      <div className="topbar-leading">
        <button
          aria-label="Open navigation"
          className="icon-button menu-button"
          onClick={onSidebarOpen}
          type="button"
        >
          <Menu aria-hidden="true" size={20} />
        </button>
        <div className="page-heading">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/dashboard">Home</Link>
            <ChevronRight aria-hidden="true" size={13} />
            <span>{title}</span>
          </nav>
          <h1>{title}</h1>
        </div>
      </div>

      <div className="topbar-actions">
        {showDashboardActions ? (
          <>
            <label className="dashboard-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search upcoming reviews"
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search reviews..."
                type="search"
                value={searchQuery}
              />
            </label>

            <div className="notification-control">
              <button
                aria-expanded={isNotificationsOpen}
                aria-label={`Open notifications (${notifications.length})`}
                className="icon-button notification-button"
                onClick={onNotificationToggle}
                type="button"
              >
                <Bell aria-hidden="true" size={17} />
                {notifications.length > 0 ? (
                  <span aria-hidden="true" className="notification-dot" />
                ) : null}
              </button>
              {isNotificationsOpen ? (
                <section aria-label="Notifications" className="notification-popover">
                  <h2>Notifications</h2>
                  <ul>
                    {notifications.map((notification) => (
                      <li key={notification}>{notification}</li>
                    ))}
                    {notifications.length === 0 ? <li>No current notifications.</li> : null}
                  </ul>
                </section>
              ) : null}
            </div>
          </>
        ) : null}

        <div className="profile-summary">
          <span aria-hidden="true" className="profile-avatar">{initials}</span>
          <span className="profile-copy">
            <span className="profile-name">{user.name}</span>
            <span className="profile-role">{user.role}</span>
          </span>
        </div>
        <button
          aria-label="Log out"
          className="icon-button logout-button"
          onClick={onLogout}
          title="Log out"
          type="button"
        >
          <LogOut aria-hidden="true" size={17} />
        </button>
      </div>
    </header>
  )
}

export default Topbar
