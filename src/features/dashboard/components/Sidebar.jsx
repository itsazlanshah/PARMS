import {
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { navigationItems } from '../data/dashboardData.js'
import { canAccessRoute } from '../../../utils/permissions.js'

const navigationIcons = {
  dashboard: LayoutDashboard,
  students: GraduationCap,
  supervisors: Users,
  reviews: ClipboardList,
  feedback: MessageSquare,
  outcomes: ClipboardCheck,
  reports: BarChart3,
  users: Users,
  settings: Settings,
}

function Sidebar({ isOpen, onClose, userRole }) {
  const { pathname } = useLocation()
  const visibleItems = navigationItems.filter((item) => canAccessRoute(userRole, item.path))

  return (
    <>
      <button
        aria-label="Close navigation"
        className={`sidebar-backdrop${isOpen ? ' is-visible' : ''}`}
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      />
      <aside
        aria-label="Primary navigation"
        className={`dashboard-sidebar${isOpen ? ' is-open' : ''}`}
      >
        <div className="sidebar-main">
          <div className="sidebar-brand">
            <Link aria-label="PARMS dashboard" className="brand-link" to="/dashboard">
              <span className="brand-mark">
                <ShieldCheck aria-hidden="true" size={21} strokeWidth={1.8} />
              </span>
              <span className="brand-copy">
                <span className="brand-name">PARMS</span>
                <span className="brand-subtitle">BU Quality Directorate</span>
              </span>
            </Link>
            <button
              aria-label="Close navigation"
              className="icon-button sidebar-close"
              onClick={onClose}
              type="button"
            >
              <X aria-hidden="true" size={19} />
            </button>
          </div>

          <nav aria-label="Main menu" className="sidebar-navigation">
            {visibleItems.map((item) => {
              const Icon = navigationIcons[item.icon]
              const isActive = pathname === item.path
              const itemClassName = [
                'navigation-item',
                isActive ? 'is-active' : '',
                item.separated ? 'has-separator' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <Link
                  aria-current={isActive ? 'page' : undefined}
                  className={itemClassName}
                  key={item.path}
                  onClick={onClose}
                  to={item.path}
                >
                  <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <footer className="sidebar-footer">
          <p className="institution-name">Bahria University</p>
          <p className="institution-caption">Quality Directorate Portal</p>
        </footer>
      </aside>
    </>
  )
}

export default Sidebar
