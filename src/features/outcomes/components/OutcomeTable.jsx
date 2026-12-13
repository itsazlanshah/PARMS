import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'

function OutcomeTable({ onDelete, onEdit, onRecord, onView, rows }) {
  if (rows.length === 0) {
    return (
      <div className="outcome-empty-state" role="status">
        <h3>No review outcomes found</h3>
        <p>Try changing the search or filters to find another review.</p>
      </div>
    )
  }

  return (
    <div className="outcomes-table-wrap">
      <table className="outcomes-table">
        <thead>
          <tr>
            <th scope="col">Review ID</th>
            <th scope="col">Student Name</th>
            <th scope="col">Student ID</th>
            <th scope="col">Programme</th>
            <th scope="col">Review Type</th>
            <th scope="col">Review Date</th>
            <th scope="col">Committee Feedback Status</th>
            <th scope="col">Final Outcome</th>
            <th scope="col">Decision Date</th>
            <th className="outcome-actions-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.review.id}>
              <td className="outcome-id-cell">{row.review.reviewId}</td>
              <td>{row.review.student?.fullName || 'Student unavailable'}</td>
              <td>{row.review.student?.studentId || 'Unavailable'}</td>
              <td>{row.review.student?.program || row.review.student?.programme || 'Unavailable'}</td>
              <td>{row.review.reviewType}</td>
              <td>{row.review.scheduledDate || 'Not set'}</td>
              <td>
                <span
                  className={`outcome-feedback-status ${row.feedbackStatus === 'Complete' ? 'is-complete' : ''}`}
                >
                  {row.feedbackStatus}
                  {row.totalAssignedMembers > 0
                    ? ` (${row.submittedFeedbackCount}/${row.totalAssignedMembers})`
                    : ''}
                </span>
              </td>
              <td>
                {row.finalOutcome || 'Not recorded'}
                {row.isLegacyOutcome ? <span className="outcome-legacy-note">Legacy</span> : null}
              </td>
              <td>{row.outcome?.decisionDate || 'Not recorded'}</td>
              <td>
                <div className="outcome-row-actions">
                  <button
                    aria-label={`View outcome for ${row.review.reviewId}`}
                    className="outcome-action-button"
                    onClick={() => onView(row)}
                    type="button"
                  >
                    <Eye aria-hidden="true" size={16} />
                  </button>
                  {row.outcome ? (
                    <>
                      <button
                        aria-label={`Edit outcome for ${row.review.reviewId}`}
                        className="outcome-action-button"
                        onClick={() => onEdit(row)}
                        type="button"
                      >
                        <Pencil aria-hidden="true" size={16} />
                      </button>
                      <button
                        aria-label={`Delete outcome for ${row.review.reviewId}`}
                        className="outcome-action-button is-danger"
                        onClick={() => onDelete(row)}
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={16} />
                      </button>
                    </>
                  ) : (
                    <button
                      aria-label={`Record outcome for ${row.review.reviewId}`}
                      className="outcome-record-button"
                      onClick={() => onRecord(row)}
                      type="button"
                    >
                      <Plus aria-hidden="true" size={15} />
                      Record
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OutcomeTable
