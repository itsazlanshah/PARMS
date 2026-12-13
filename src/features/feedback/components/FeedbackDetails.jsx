function Detail({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children || 'Not recorded'}</dd>
    </div>
  )
}

function FeedbackDetails({
  committeeMemberName,
  feedback,
  onClose,
  onEdit,
  review,
  student,
}) {
  const reviewId = review?.reviewId || feedback.displayReviewId || feedback.reviewId || 'Unavailable'
  const studentName = student?.fullName || feedback.studentName || 'Student unavailable'

  return (
    <section aria-labelledby="feedback-details-heading" className="content-card feedback-details">
      <header className="section-header">
        <div>
          <h2 id="feedback-details-heading">Submitted Feedback</h2>
          <p>Read-only feedback for review {reviewId}.</p>
        </div>
        <div className="feedback-details-actions">
          {onEdit ? (
            <button className="secondary-button" onClick={onEdit} type="button">
              Edit My Feedback
            </button>
          ) : null}
          {onClose ? (
            <button className="secondary-button" onClick={onClose} type="button">
              Close details
            </button>
          ) : null}
        </div>
      </header>

      <dl className="feedback-details-grid">
        <Detail label="Review ID">{reviewId}</Detail>
        <Detail label="Student Name">{studentName}</Detail>
        <Detail label="Review Type">{review?.reviewType}</Detail>
        <Detail label="Committee Member">{committeeMemberName || feedback.committeeMemberName}</Detail>
        <Detail label="Review Date">{review?.scheduledDate}</Detail>
        <Detail label="Overall Assessment">{feedback.overallAssessment}</Detail>
        <Detail label="Final Recommendation">{feedback.finalRecommendation}</Detail>
        <Detail label="Submission Date">{feedback.submittedAt}</Detail>
        <Detail label="Last Updated">{feedback.lastUpdatedAt}</Detail>
      </dl>

      <div className="feedback-detail-text">
        <h3>Strengths / Positive Observations</h3>
        <p>{feedback.strengths || 'Not recorded in this legacy feedback entry.'}</p>
        <h3>Areas Requiring Improvement</h3>
        <p>{feedback.areasRequiringImprovement || 'Not recorded in this legacy feedback entry.'}</p>
        <h3>Recommendations</h3>
        <p>{feedback.recommendations || 'Not recorded.'}</p>
      </div>
    </section>
  )
}

export default FeedbackDetails
