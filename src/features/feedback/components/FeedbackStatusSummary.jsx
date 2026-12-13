import { Link } from 'react-router'

function FeedbackStatusSummary({ feedback, reviewId }) {
  const query = new URLSearchParams({ reviewId })
  if (feedback) {
    query.set('edit', '1')
  }

  return (
    <section aria-labelledby="my-feedback-heading" className="feedback-status-summary">
      <div className="feedback-summary-header">
        <h3 id="my-feedback-heading">My Feedback</h3>
        <span className={`feedback-status ${feedback ? 'is-submitted' : 'is-pending'}`}>
          {feedback ? 'Submitted' : 'Pending'}
        </span>
      </div>
      {feedback ? (
        <>
          <dl className="feedback-summary-grid">
            <div><dt>Overall Assessment</dt><dd>{feedback.overallAssessment || 'Not recorded'}</dd></div>
            <div>
              <dt>Strengths / Positive Observations</dt>
              <dd>{feedback.strengths || 'Not recorded'}</dd>
            </div>
            <div>
              <dt>Areas Requiring Improvement</dt>
              <dd>{feedback.areasRequiringImprovement || 'Not recorded'}</dd>
            </div>
            <div>
              <dt>Recommendations</dt>
              <dd>{feedback.recommendations || 'Not recorded'}</dd>
            </div>
            <div>
              <dt>Final Recommendation</dt>
              <dd>{feedback.finalRecommendation || 'Not recorded'}</dd>
            </div>
            <div><dt>Submission Date</dt><dd>{feedback.submittedAt || 'Not recorded'}</dd></div>
            <div><dt>Last Updated</dt><dd>{feedback.lastUpdatedAt || 'Not recorded'}</dd></div>
          </dl>
          <Link className="feedback-edit-link" to={`/feedback?${query.toString()}`}>
            Edit My Feedback
          </Link>
        </>
      ) : (
        <>
          <p>You have not submitted feedback for this review.</p>
          <Link className="feedback-edit-link" to={`/feedback?${query.toString()}`}>
            Submit Feedback
          </Link>
        </>
      )}
    </section>
  )
}

export default FeedbackStatusSummary
