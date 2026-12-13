import {
  CalendarDays,
  Check,
  MessageSquare,
  UserRound,
} from 'lucide-react'
const activityIcons = {
  calendar: CalendarDays,
  feedback: MessageSquare,
  complete: Check,
  student: UserRound,
}

function RecentActivity({ activities }) {
  return (
    <section aria-labelledby="recent-activity-heading" className="content-card recent-activity">
      <header className="section-header">
        <div>
          <h2 id="recent-activity-heading">Recent Activity</h2>
          <p>Latest updates across review workflows</p>
        </div>
      </header>

      <ul className="activity-list">
        {activities.map((activity) => {
          const Icon = activityIcons[activity.icon]

          return (
            <li className="activity-item" key={activity.title}>
              <span className={`activity-icon ${activity.tone}`}>
                <Icon aria-hidden="true" size={16} strokeWidth={1.8} />
              </span>
              <span className="activity-copy">
                <span className="activity-title">{activity.title}</span>
                <span className="activity-detail">{activity.detail}</span>
              </span>
              <time className="activity-time">{activity.time}</time>
            </li>
          )
        })}
        {activities.length === 0 ? (
          <li className="activity-empty" role="status">No recent activity has been recorded.</li>
        ) : null}
      </ul>
    </section>
  )
}

export default RecentActivity
