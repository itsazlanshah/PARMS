function CommitteeFeedbackSummary({ outcomeRow }) {
  const { assignedMembers, allFeedbackSubmitted, feedbackRecords, feedbackStatus } = outcomeRow
  const assignedMemberIds = new Set(assignedMembers.map((member) => member.id))

  return (
    <section
      aria-labelledby="outcome-feedback-heading"
      className="outcome-feedback-summary"
    >
      <div className="outcome-feedback-heading">
        <div>
          <h3 id="outcome-feedback-heading">Committee Feedback Summary</h3>
          <p>
            {outcomeRow.submittedFeedbackCount} of {outcomeRow.totalAssignedMembers} assigned
            committee members submitted feedback.
          </p>
        </div>
        <span className={`outcome-feedback-status ${feedbackStatus === 'Complete' ? 'is-complete' : ''}`}>
          {feedbackStatus}
        </span>
      </div>

      {assignedMembers.length > 0 ? (
        <ul className="outcome-assigned-member-list">
          {assignedMembers.map((member) => {
            const memberFeedback = feedbackRecords.filter(
              (record) => record.committeeMemberId === member.id,
            )
            const hasSubmitted = memberFeedback.length > 0

            return (
              <li key={member.id}>
                <strong>{member.name}</strong>
                <span>{hasSubmitted ? 'Submitted' : 'Pending'}</span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="outcome-feedback-empty">No committee members are assigned to this review.</p>
      )}

      {feedbackRecords.length > 0 ? (
        <div className="outcome-submitted-feedback">
          <h4>Submitted Feedback</h4>
          {feedbackRecords.map((record) => (
            <article className="outcome-feedback-record" key={record.id}>
              <h5>{record.committeeMemberName}</h5>
              <dl>
                <div>
                  <dt>Overall Assessment</dt>
                  <dd>{record.overallAssessment || 'Not recorded in this legacy feedback.'}</dd>
                </div>
                <div>
                  <dt>Final Recommendation</dt>
                  <dd>{record.finalRecommendation || 'Not recorded in this legacy feedback.'}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <p className="outcome-feedback-empty">No committee feedback has been submitted.</p>
      )}

      {!allFeedbackSubmitted && assignedMembers.length > 0 ? (
        <p className="outcome-feedback-warning" role="status">
          Feedback is pending from one or more assigned committee members. You may still record
          the outcome.
        </p>
      ) : null}
      {assignedMembers.length === 0 ? (
        <p className="outcome-feedback-warning" role="status">
          No committee members are assigned. The outcome can still be recorded.
        </p>
      ) : null}
      {feedbackRecords.some((record) => !assignedMemberIds.has(record.committeeMemberId)) ? (
        <p className="outcome-feedback-note">
          Historical submissions from members not currently assigned to this review are included.
        </p>
      ) : null}
    </section>
  )
}

export default CommitteeFeedbackSummary
