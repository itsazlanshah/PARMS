import CommitteeFeedbackSummary from './CommitteeFeedbackSummary.jsx'

function OutcomeDetails({ onClose, row }) {
  const { outcome, review } = row

  return (
    <section
      aria-labelledby="outcome-details-heading"
      className="content-card outcome-details"
    >
      <header className="section-header">
        <div>
          <h2 id="outcome-details-heading">Review Outcome Details</h2>
          <p>Decision information for review {review.reviewId}.</p>
        </div>
        <button className="secondary-button" onClick={onClose} type="button">
          Close details
        </button>
      </header>

      <dl className="outcome-details-grid">
        <div><dt>Review ID</dt><dd>{review.reviewId}</dd></div>
        <div><dt>Student Name</dt><dd>{review.student?.fullName || 'Unavailable'}</dd></div>
        <div><dt>Student ID</dt><dd>{review.student?.studentId || 'Unavailable'}</dd></div>
        <div><dt>Programme</dt><dd>{review.student?.program || review.student?.programme || 'Unavailable'}</dd></div>
        <div><dt>Review Type</dt><dd>{review.reviewType}</dd></div>
        <div><dt>Review Date</dt><dd>{review.scheduledDate || 'Not set'}</dd></div>
        <div><dt>Review Status</dt><dd>{review.status}</dd></div>
        <div><dt>Final Decision</dt><dd>{outcome?.finalDecision || review.outcome || 'Not recorded'}</dd></div>
        <div><dt>Decision Date</dt><dd>{outcome?.decisionDate || 'Not recorded'}</dd></div>
        <div><dt>Follow-up Date</dt><dd>{outcome?.followUpDate || 'Not set'}</dd></div>
        <div><dt>Decision Remarks</dt><dd>{outcome?.decisionRemarks || 'Not recorded'}</dd></div>
        <div><dt>Required Actions / Recommendations</dt><dd>{outcome?.requiredActions || 'Not recorded'}</dd></div>
        <div className="outcome-summary-detail">
          <dt>Committee Feedback Summary</dt>
          <dd>{outcome?.committeeFeedbackSummary || 'No outcome summary has been recorded.'}</dd>
        </div>
      </dl>

      {row.isLegacyOutcome ? (
        <p className="outcome-legacy-warning" role="status">
          This decision is from a legacy review record. Its original value is preserved; record a
          formal outcome to add structured decision details.
        </p>
      ) : null}

      <CommitteeFeedbackSummary outcomeRow={row} />

      {outcome?.history?.length > 0 ? (
        <section aria-labelledby="outcome-history-heading" className="outcome-history">
          <h3 id="outcome-history-heading">Outcome History</h3>
          <ol>
            {outcome.history.map((entry, index) => (
              <li key={`${entry.updatedAt || entry.deletedAt || entry.source}-${index}`}>
                <strong>{entry.finalDecision || 'Previous decision'}</strong>
                <span>{entry.event === 'deleted' ? 'Outcome deleted' : 'Prior decision'}</span>
                {entry.decisionDate ? <time dateTime={entry.decisionDate}>{entry.decisionDate}</time> : null}
                {entry.updatedAt ? <time dateTime={entry.updatedAt}>{entry.updatedAt}</time> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </section>
  )
}

export default OutcomeDetails
