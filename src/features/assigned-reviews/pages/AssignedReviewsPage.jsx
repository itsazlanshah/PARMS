import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import useAssignedReviews from '../hooks/useAssignedReviews.js'
import AssignedReviewDetails from '../components/AssignedReviewDetails.jsx'
import AssignedReviewTable from '../components/AssignedReviewTable.jsx'
import useCommitteeFeedback from '../../feedback/hooks/useCommitteeFeedback.js'
import './assigned-reviews.css'

function AssignedReviewsPage() {
  const { user } = useAuth()
  const { error, reviews } = useAssignedReviews(user)
  const {
    entries: feedbackEntries,
    error: feedbackError,
  } = useCommitteeFeedback(user)
  const [searchQuery, setSearchQuery] = useState('')
  const [reviewTypeFilter, setReviewTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [scheduledDateFilter, setScheduledDateFilter] = useState('')
  const [viewedReviewId, setViewedReviewId] = useState(null)

  const reviewTypes = useMemo(
    () => [...new Set(reviews.map((review) => review.reviewType).filter(Boolean))].sort(),
    [reviews],
  )
  const statuses = useMemo(
    () => [...new Set(reviews.map((review) => review.status).filter(Boolean))].sort(),
    [reviews],
  )
  const filteredReviews = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()
    return reviews.filter((review) => {
      const studentName = review.student?.fullName || review.studentSnapshot?.fullName || ''
      const studentId = review.student?.studentId || review.studentSnapshot?.studentId || ''
      return (
        (studentName.toLocaleLowerCase().includes(normalizedQuery) ||
          studentId.toLocaleLowerCase().includes(normalizedQuery)) &&
        (!reviewTypeFilter || review.reviewType === reviewTypeFilter) &&
        (!statusFilter || review.status === statusFilter) &&
        (!scheduledDateFilter || review.scheduledDate === scheduledDateFilter)
      )
    })
  }, [reviews, reviewTypeFilter, scheduledDateFilter, searchQuery, statusFilter])

  const viewedReview = viewedReviewId
    ? reviews.find((review) => review.id === viewedReviewId) || null
    : null
  const feedbackByReviewId = useMemo(
    () => new Map(feedbackEntries.map((entry) => [entry.review.id, entry])),
    [feedbackEntries],
  )
  const hasActiveFilters = Boolean(
    searchQuery || reviewTypeFilter || statusFilter || scheduledDateFilter,
  )

  function clearFilters() {
    setSearchQuery('')
    setReviewTypeFilter('')
    setStatusFilter('')
    setScheduledDateFilter('')
  }

  return (
    <DashboardLayout showDashboardActions={false} title="My Assigned Reviews">
      <section aria-labelledby="assigned-reviews-heading" className="assigned-reviews-page">
        <header className="assigned-reviews-page-heading">
          <div>
            <h2 id="assigned-reviews-heading">My Assigned Reviews</h2>
            <p>Review schedules assigned to you as a Committee Member.</p>
          </div>
          <span className="assigned-review-count" aria-label={`${reviews.length} assigned reviews`}>
            {reviews.length} assigned
          </span>
        </header>

        {error ? <p className="assigned-review-page-error" role="alert">{error}</p> : null}
        {feedbackError ? (
          <p className="assigned-review-page-error" role="alert">{feedbackError}</p>
        ) : null}

        {viewedReview ? (
          <AssignedReviewDetails
            feedback={feedbackByReviewId.get(viewedReview.id)?.feedback || null}
            onClose={() => setViewedReviewId(null)}
            review={viewedReview}
          />
        ) : null}

        <section
          aria-label="My assigned review schedules"
          className="content-card assigned-reviews-list-card"
        >
          <div className="assigned-reviews-list-heading">
            <div>
              <h2>Assigned Schedules</h2>
              <p>{filteredReviews.length} of {reviews.length} assigned review records</p>
            </div>
          </div>

          <div className="assigned-review-filters">
            <label className="assigned-review-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search assigned students"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by student name or ID..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <button
                  aria-label="Clear assigned review search"
                  className="assigned-review-clear-search"
                  onClick={() => setSearchQuery('')}
                  type="button"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </label>

            <label className="assigned-review-filter">
              <span>Review Type</span>
              <select
                aria-label="Filter assigned reviews by type"
                onChange={(event) => setReviewTypeFilter(event.target.value)}
                value={reviewTypeFilter}
              >
                <option value="">All review types</option>
                {reviewTypes.map((reviewType) => (
                  <option key={reviewType} value={reviewType}>{reviewType}</option>
                ))}
              </select>
            </label>

            <label className="assigned-review-filter">
              <span>Review Status</span>
              <select
                aria-label="Filter assigned reviews by status"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="">All statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>

            <label className="assigned-review-filter">
              <span>Scheduled Date</span>
              <input
                aria-label="Filter assigned reviews by date"
                onChange={(event) => setScheduledDateFilter(event.target.value)}
                type="date"
                value={scheduledDateFilter}
              />
            </label>

            <button
              className="secondary-button assigned-review-clear-filters"
              disabled={!hasActiveFilters}
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          </div>

          <AssignedReviewTable
            feedbackByReviewId={feedbackByReviewId}
            onView={setViewedReviewId}
            reviews={filteredReviews}
          />
        </section>
      </section>
    </DashboardLayout>
  )
}

export default AssignedReviewsPage
