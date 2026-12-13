import { Plus } from 'lucide-react'

const statusClassNames = {
  'In Progress': 'info',
  Pending: 'warning',
  Scheduled: 'primary',
}

function formatReviewDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`))
}

function UpcomingReviews({ reviews, searchQuery }) {
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase()
  const availableReviews = reviews || []
  const filteredReviews = availableReviews.filter((review) =>
    [
      review.programme,
      review.reviewType,
      review.date,
      review.committee,
      review.status,
    ].some((value) => String(value).toLocaleLowerCase().includes(normalizedQuery)),
  )

  return (
    <section aria-labelledby="upcoming-reviews-heading" className="upcoming-section">
      <div className="upcoming-heading-row">
        <div>
          <h2 id="upcoming-reviews-heading">Upcoming Reviews</h2>
          <p>Scheduled Ph.D. and MS/MPhil academic reviews requiring oversight</p>
        </div>
        <button
          className="primary-button"
          disabled
          title="Review scheduling is not available in this dashboard demo."
          type="button"
        >
          <Plus aria-hidden="true" size={17} />
          Schedule Review
        </button>
      </div>

      <div className="reviews-table-wrap">
        <table className="reviews-table">
          <thead>
            <tr>
              <th scope="col">Programme</th>
              <th scope="col">Review Type</th>
              <th scope="col">Scheduled Date</th>
              <th scope="col">Assigned Committee</th>
              <th scope="col">Status</th>
              <th scope="col" className="action-heading">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredReviews.map((review) => (
              <tr key={review.id}>
                <td className="programme-cell">{review.programme}</td>
                <td>{review.reviewType}</td>
                <td className="date-cell">{formatReviewDate(review.date)}</td>
                <td>{review.committee}</td>
                <td>
                  <span className={`review-status ${statusClassNames[review.status]}`}>
                    <span aria-hidden="true" />
                    {review.status}
                  </span>
                </td>
                <td className="action-cell">
                  <button
                    disabled
                    title="Review details are not available in this dashboard demo."
                    type="button"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
            {reviews === null ? (
              <tr>
                <td className="empty-reviews" colSpan="6">
                  Upcoming reviews are unavailable because stored review data could not be read.
                </td>
              </tr>
            ) : null}
            {reviews !== null && filteredReviews.length === 0 ? (
              <tr>
                <td className="empty-reviews" colSpan="6">
                  No upcoming reviews match “{searchQuery.trim()}”.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default UpcomingReviews
