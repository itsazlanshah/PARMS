import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
} from 'lucide-react'
const statisticIcons = {
  students: GraduationCap,
  programmes: BookOpen,
  scheduling: CalendarDays,
  reviews: ClipboardList,
}

function StatCards({ stats }) {
  return (
    <section aria-label="Key postgraduate review metrics" className="stats-grid">
      {stats.map((stat) => {
        const Icon = statisticIcons[stat.icon]

        return (
          <article className="stat-card" key={stat.label}>
            <div className="stat-content">
              <p className="stat-label">{stat.label}</p>
              <div className="stat-value-row">
                <p className="stat-value">{stat.value}</p>
                <span className={`stat-icon ${stat.noteTone}`}>
                  <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
                </span>
              </div>
            </div>
            <div className="stat-footer">
              <span>{stat.detail}</span>
              {stat.note ? (
                <span className={`stat-note ${stat.noteTone}`}>{stat.note}</span>
              ) : null}
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default StatCards
