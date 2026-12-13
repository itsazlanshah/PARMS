function Detail({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children || 'Not provided'}</dd>
    </div>
  )
}

function ReviewDetails({ committeeMembers, onClose, review, student, supervisor }) {
  const committeeById = new Map(committeeMembers.map((member) => [member.id, member]))
  const assignedCommittee = review.committeeMemberIds.map(
    (memberId) => committeeById.get(memberId) || { id: memberId, name: `Unknown member (${memberId})` },
  )
  const displayedStudent = student || review.studentSnapshot

  return (
    <section aria-labelledby="review-details-heading" className="content-card review-details">
      <header className="section-header">
        <div>
          <h2 id="review-details-heading">Review Details</h2>
          <p>Complete schedule and participant information for {review.reviewId}.</p>
        </div>
        <button className="secondary-button" onClick={onClose} type="button">Close details</button>
      </header>

      <dl className="review-details-grid">
        <Detail label="Review ID">{review.reviewId}</Detail>
        <Detail label="Status">{review.status}</Detail>
        <Detail label="Review Type">{review.reviewType}</Detail>
        <Detail label="Scheduled Date">{review.scheduledDate}</Detail>
        <Detail label="Scheduled Time">{review.scheduledTime}</Detail>
        <Detail label="Venue">{review.venue}</Detail>
        <Detail label="Student Name">{displayedStudent?.fullName}</Detail>
        <Detail label="Student ID">{displayedStudent?.studentId}</Detail>
        <Detail label="Programme">{student?.program || student?.programme}</Detail>
        <Detail label="Student Email">{student?.email}</Detail>
        <Detail label="Department">{student?.department}</Detail>
        <Detail label="Supervisor">{supervisor?.fullName || supervisor?.name || 'Not assigned'}</Detail>
        <Detail label="Supervisor Email">{supervisor?.email}</Detail>
        <Detail label="Supervisor Department">{supervisor?.department}</Detail>
      </dl>

      <div className="review-associated-committee">
        <h3>Assigned Committee Members ({assignedCommittee.length})</h3>
        {assignedCommittee.length > 0 ? (
          <ul>
            {assignedCommittee.map((member) => (
              <li key={member.id}>
                <span>{member.name}</span>
                <span>{member.email || member.id}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No committee members are assigned to this review.</p>
        )}
      </div>

      <div className="review-notes">
        <h3>Additional Notes</h3>
        <p>{review.additionalNotes || 'No additional notes.'}</p>
      </div>
    </section>
  )
}

export default ReviewDetails
