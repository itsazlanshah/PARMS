import { Eye, Pencil, Trash2 } from 'lucide-react'

function getStudentName(review) {
  return review.student?.fullName || review.studentSnapshot?.fullName || 'Student record unavailable'
}

function ReviewTable({ onDelete, onEdit, onView, reviews }) {
  if (reviews.length === 0) {
    return (
      <div className="review-empty-state" role="status">
        <h3>No reviews found</h3>
        <p>Try changing your search or filters, or schedule a new review.</p>
      </div>
    )
  }

  return (
    <div className="reviews-table-wrap">
      <table className="review-schedule-table">
        <thead>
          <tr>
            <th scope="col">Review ID</th>
            <th scope="col">Student Name</th>
            <th scope="col">Student ID</th>
            <th scope="col">Programme</th>
            <th scope="col">Supervisor</th>
            <th scope="col">Review Type</th>
            <th scope="col">Scheduled Date</th>
            <th scope="col">Scheduled Time</th>
            <th scope="col">Venue</th>
            <th scope="col">Status</th>
            <th className="review-action-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => (
            <tr key={review.id}>
              <td className="review-id-cell">{review.reviewId}</td>
              <td className="review-student-cell">{getStudentName(review)}</td>
              <td>{review.student?.studentId || review.studentSnapshot?.studentId || 'Unavailable'}</td>
              <td>{review.student?.program || review.student?.programme || 'Unavailable'}</td>
              <td>{review.supervisor?.fullName || review.supervisor?.name || 'Not assigned'}</td>
              <td>{review.reviewType}</td>
              <td>{review.scheduledDate || 'Not set'}</td>
              <td>{review.scheduledTime || 'Not set'}</td>
              <td>{review.venue || 'Not set'}</td>
              <td>
                <span
                  className={`review-schedule-status status-${review.status
                    .toLocaleLowerCase()
                    .replaceAll(' ', '-')}`}
                >
                  {review.status}
                </span>
              </td>
              <td>
                <div className="review-row-actions">
                  <button
                    aria-label={`View ${review.reviewId}`}
                    className="review-action-button"
                    onClick={() => onView(review)}
                    type="button"
                  >
                    <Eye aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label={`Edit ${review.reviewId}`}
                    className="review-action-button"
                    onClick={() => onEdit(review)}
                    type="button"
                  >
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label={`Delete ${review.reviewId}`}
                    className="review-action-button is-danger"
                    onClick={() => onDelete(review)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ReviewTable
