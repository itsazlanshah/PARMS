import { useMemo, useState } from 'react'
import { CalendarDays, ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../../hooks/useAuth.js'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import useAssignedReviews from '../hooks/useAssignedReviews.js'
import '../pages/assigned-reviews.css'

function formatReviewDate(date) {
  if (!date) {
    return 'Date not set'
  }

  const parsedDate = new Date(`${date}T12:00:00Z`)
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsedDate)
}

function getTodayDate() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

function CommitteeDashboard() {
  const { user } = useAuth()
  const { error, reviews } = useAssignedReviews(user)
  const [searchQuery, setSearchQuery] = useState('')

  const upcomingReviews = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()
    return reviews
      .filter((review) => {
        const studentName = review.student?.fullName || review.studentSnapshot?.fullName || ''
        const studentId = review.student?.studentId || review.studentSnapshot?.studentId || ''
        return (
          review.status === 'Scheduled' &&
          review.scheduledDate >= getTodayDate() &&
          [
            studentName,
            studentId,
            review.reviewType,
            review.scheduledDate,
          ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
        )
      })
      .sort((first, second) =>
        `${first.scheduledDate} ${first.scheduledTime}`.localeCompare(
          `${second.scheduledDate} ${second.scheduledTime}`,
        ),
      )
  }, [reviews, searchQuery])

  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  return (
    <DashboardLayout
      onSearchChange={setSearchQuery}
      searchQuery={searchQuery}
      title="Dashboard"
    >
      <section aria-labelledby="welcome-heading" className="welcome-section">
        <div>
          <h2 id="welcome-heading">Welcome back, {user.name}</h2>
          <p>Here&apos;s an overview of reviews assigned to you.</p>
        </div>
        <div className="current-date">
          <CalendarDays aria-hidden="true" size={16} />
          <time>{today}</time>
        </div>
      </section>

      {error ? <p className="assigned-review-page-error" role="alert">{error}</p> : null}

      <section aria-label="My review statistics" className="committee-stats-grid">
        <article className="stat-card">
          <div className="stat-content">
            <p className="stat-label">Assigned Reviews</p>
            <div className="stat-value-row">
              <p className="stat-value">{reviews.length}</p>
              <span className="stat-icon primary">
                <ClipboardList aria-hidden="true" size={21} strokeWidth={1.8} />
              </span>
            </div>
          </div>
          <div className="stat-footer">
            <span>Across all review statuses</span>
            <Link to="/assigned-reviews">My Assigned Reviews</Link>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-content">
            <p className="stat-label">Upcoming Assigned Reviews</p>
            <div className="stat-value-row">
              <p className="stat-value">{upcomingReviews.length}</p>
              <span className="stat-icon info">
                <CalendarDays aria-hidden="true" size={21} strokeWidth={1.8} />
              </span>
            </div>
          </div>
          <div className="stat-footer">
            <span>Scheduled from today onward</span>
            <Link to="/assigned-reviews">View schedule</Link>
          </div>
        </article>
      </section>

      <section aria-labelledby="committee-upcoming-heading" className="content-card committee-upcoming-card">
        <header className="section-header">
          <div>
            <h2 id="committee-upcoming-heading">Upcoming Assigned Reviews</h2>
            <p>Your scheduled reviews that are still upcoming.</p>
          </div>
          <Link className="committee-view-all-link" to="/assigned-reviews">
            My Assigned Reviews
          </Link>
        </header>

        {upcomingReviews.length > 0 ? (
          <div className="committee-upcoming-list">
            {upcomingReviews.map((review) => (
              <article className="committee-upcoming-item" key={review.id}>
                <div>
                  <h3>{review.reviewType}</h3>
                  <p>
                    {review.student?.fullName || review.studentSnapshot?.fullName || 'Student unavailable'}
                    {' · '}
                    {review.student?.studentId || review.studentSnapshot?.studentId || 'ID unavailable'}
                  </p>
                </div>
                <div className="committee-upcoming-meta">
                  <time dateTime={review.scheduledDate}>{formatReviewDate(review.scheduledDate)}</time>
                  <span>{review.scheduledTime || 'Time not set'}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="assigned-review-empty-state" role="status">
            <h3>No upcoming assigned reviews</h3>
            <p>Newly assigned upcoming schedules will appear here.</p>
          </div>
        )}
      </section>
    </DashboardLayout>
  )
}

export default CommitteeDashboard
