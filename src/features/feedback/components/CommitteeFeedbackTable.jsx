import { Link } from 'react-router'

function CommitteeFeedbackTable({ entries }) {
  if (entries.length === 0) {
    return (
      <div className="feedback-empty-state" role="status">
        <h3>No assigned reviews are available</h3>
        <p>Feedback forms will appear here when reviews are assigned to your account.</p>
      </div>
    )
  }

  return (
    <div className="feedback-table-wrap">
      <table className="feedback-table">
        <thead>
          <tr>
            <th scope="col">Review ID</th>
            <th scope="col">Student Name</th>
            <th scope="col">Review Type</th>
            <th scope="col">Review Date</th>
            <th scope="col">Feedback Status</th>
            <th scope="col">Submission Date</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ feedback, review, status }) => {
            const query = new URLSearchParams({ reviewId: review.id })
            if (feedback) {
              query.set('edit', '1')
            }

            return (
              <tr key={review.id}>
                <td className="feedback-id-cell">{review.reviewId}</td>
                <td>{review.student?.fullName || review.studentSnapshot?.fullName || 'Student unavailable'}</td>
                <td>{review.reviewType}</td>
                <td>{review.scheduledDate || 'Not set'}</td>
                <td>
                  <span className={`feedback-status ${feedback ? 'is-submitted' : 'is-pending'}`}>
                    {status}
                  </span>
                </td>
                <td>{feedback?.submittedAt || 'Not submitted'}</td>
                <td>
                  <Link className="feedback-row-link" to={`/feedback?${query.toString()}`}>
                    {feedback ? 'Edit Feedback' : 'Submit Feedback'}
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default CommitteeFeedbackTable
