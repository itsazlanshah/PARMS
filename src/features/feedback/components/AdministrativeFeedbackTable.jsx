function AdministrativeFeedbackTable({ feedbackEntries, onView }) {
  if (feedbackEntries.length === 0) {
    return (
      <div className="feedback-empty-state" role="status">
        <h3>No submitted feedback</h3>
        <p>Submitted committee feedback will appear here.</p>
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
            <th scope="col">Committee Member</th>
            <th scope="col">Overall Assessment</th>
            <th scope="col">Final Recommendation</th>
            <th scope="col">Submission Date</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {feedbackEntries.map((entry) => (
            <tr key={entry.id}>
              <td className="feedback-id-cell">{entry.displayReviewId}</td>
              <td>{entry.studentName}</td>
              <td>{entry.committeeMemberName}</td>
              <td>{entry.overallAssessment || 'Not recorded'}</td>
              <td>{entry.finalRecommendation || 'Not recorded'}</td>
              <td>{entry.submittedAt || 'Not recorded'}</td>
              <td>
                <span className="feedback-status is-submitted">Submitted</span>
              </td>
              <td>
                <button
                  aria-label={`View feedback for ${entry.displayReviewId} by ${entry.committeeMemberName}`}
                  className="feedback-row-link"
                  onClick={() => onView(entry.id)}
                  type="button"
                >
                  View Feedback
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AdministrativeFeedbackTable
