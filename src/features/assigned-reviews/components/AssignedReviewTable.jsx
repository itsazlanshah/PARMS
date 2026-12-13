import { Eye } from 'lucide-react'
import { Link } from 'react-router'

function AssignedReviewTable({ feedbackByReviewId, onView, reviews }) {
  if (reviews.length === 0) {
    return (
      <div className="assigned-review-empty-state" role="status">
        <h3>No assigned reviews found</h3>
        <p>Try changing your search or filters, or check back when a review is assigned to you.</p>
      </div>
    )
  }

  return (
    <div className="assigned-reviews-table-wrap">
      <table className="assigned-reviews-table">
        <thead>
          <tr>
            <th scope="col">Review ID</th>
            <th scope="col">Student Name</th>
            <th scope="col">Student ID</th>
            <th scope="col">Programme</th>
            <th scope="col">Review Type</th>
            <th scope="col">Scheduled Date</th>
            <th scope="col">Scheduled Time</th>
            <th scope="col">Venue</th>
            <th scope="col">Review Status</th>
            <th scope="col">Feedback Status</th>
            <th className="assigned-review-action-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => {
            const feedbackEntry = feedbackByReviewId.get(review.id)
            const query = new URLSearchParams({ reviewId: review.id })
            if (feedbackEntry?.feedback) {
              query.set('edit', '1')
            }

            return (
              <tr key={review.id}>
              <td className="assigned-review-id-cell">{review.reviewId}</td>
              <td className="assigned-review-student-cell">
                {review.student?.fullName || review.studentSnapshot?.fullName || 'Student unavailable'}
              </td>
              <td>{review.student?.studentId || review.studentSnapshot?.studentId || 'Unavailable'}</td>
              <td>{review.student?.program || review.student?.programme || 'Unavailable'}</td>
              <td>{review.reviewType}</td>
              <td>{review.scheduledDate || 'Not set'}</td>
              <td>{review.scheduledTime || 'Not set'}</td>
              <td>{review.venue || 'Not set'}</td>
              <td>
                <span
                  className={`assigned-review-status status-${review.status
                    .toLocaleLowerCase()
                    .replaceAll(' ', '-')}`}
                >
                  {review.status}
                </span>
              </td>
              <td>
                <span
                  className={`feedback-status ${feedbackEntry?.feedback ? 'is-submitted' : 'is-pending'}`}
                >
                  {feedbackEntry?.status || 'Pending'}
                </span>
              </td>
              <td>
                <div className="assigned-review-row-actions">
                  <button
                    aria-label={`View ${review.reviewId}`}
                    className="assigned-review-action-button"
                    onClick={() => onView(review.id)}
                    type="button"
                  >
                    <Eye aria-hidden="true" size={16} />
                    <span>View</span>
                  </button>
                  <Link
                    aria-label={`${feedbackEntry?.feedback ? 'Edit' : 'Submit'} feedback for review ${review.reviewId}`}
                    className="assigned-review-feedback-link"
                    to={`/feedback?${query.toString()}`}
                  >
                    {feedbackEntry?.feedback ? 'Edit Feedback' : 'Submit Feedback'}
                  </Link>
                </div>
              </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default AssignedReviewTable
