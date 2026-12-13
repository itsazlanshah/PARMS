function Detail({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children || 'Not provided'}</dd>
    </div>
  )
}

import FeedbackStatusSummary from '../../feedback/components/FeedbackStatusSummary.jsx'

function AssignedReviewDetails({ feedback, onClose, review }) {
  return (
    <section
      aria-labelledby="assigned-review-details-heading"
      className="content-card assigned-review-details"
    >
      <header className="section-header">
        <div>
          <h2 id="assigned-review-details-heading">Review Details</h2>
          <p>Relevant information for assigned review {review.reviewId}.</p>
        </div>
        <button className="secondary-button" onClick={onClose} type="button">
          Close details
        </button>
      </header>

      <dl className="assigned-review-details-grid">
        <Detail label="Review ID">{review.reviewId}</Detail>
        <Detail label="Review Status">{review.status}</Detail>
        <Detail label="Review Type">{review.reviewType}</Detail>
        <Detail label="Scheduled Date">{review.scheduledDate}</Detail>
        <Detail label="Scheduled Time">{review.scheduledTime}</Detail>
        <Detail label="Venue">{review.venue}</Detail>
        <Detail label="Student Name">
          {review.student?.fullName || review.studentSnapshot?.fullName}
        </Detail>
        <Detail label="Student ID">
          {review.student?.studentId || review.studentSnapshot?.studentId}
        </Detail>
        <Detail label="Programme">
          {review.student?.program || review.student?.programme}
        </Detail>
        <Detail label="Department">{review.student?.department}</Detail>
        <Detail label="Student Email">{review.student?.email}</Detail>
        <Detail label="Supervisor">
          {review.supervisor?.fullName || review.supervisor?.name || 'Not assigned'}
        </Detail>
        <Detail label="Supervisor Email">{review.supervisor?.email}</Detail>
        <Detail label="Supervisor Department">{review.supervisor?.department}</Detail>
      </dl>

      <section aria-labelledby="other-committee-heading" className="assigned-review-committee">
        <h3 id="other-committee-heading">
          Other Assigned Committee Members ({review.otherCommitteeMembers.length})
        </h3>
        {review.otherCommitteeMembers.length > 0 ? (
          <ul>
            {review.otherCommitteeMembers.map((member) => (
              <li key={member.id}>
                <span>{member.name}</span>
                <span>{member.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No other committee members are assigned to this review.</p>
        )}
      </section>

      <section aria-labelledby="assigned-review-notes-heading" className="assigned-review-notes">
        <h3 id="assigned-review-notes-heading">Review Notes</h3>
        <p>{review.additionalNotes || 'No additional notes.'}</p>
      </section>

      <FeedbackStatusSummary feedback={feedback} reviewId={review.id} />
    </section>
  )
}

export default AssignedReviewDetails
