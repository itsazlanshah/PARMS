function formatAdmissionDate(date) {
  if (!date) {
    return 'Not recorded'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`))
}

function StudentDetails({ onClose, student, supervisor }) {
  return (
    <section aria-labelledby="student-details-heading" className="content-card student-details">
      <header className="section-header">
        <div>
          <h2 id="student-details-heading">Student Details</h2>
          <p>Complete record for {student.fullName}</p>
        </div>
        <button className="secondary-button" onClick={onClose} type="button">
          Close details
        </button>
      </header>

      <dl className="student-details-grid">
        <div><dt>Student ID</dt><dd>{student.studentId}</dd></div>
        <div><dt>Full Name</dt><dd>{student.fullName}</dd></div>
        <div><dt>Email</dt><dd>{student.email}</dd></div>
        <div><dt>Programme</dt><dd>{student.programme}</dd></div>
        <div><dt>Department</dt><dd>{student.department}</dd></div>
        <div><dt>Supervisor</dt><dd>{supervisor?.name ?? 'Unassigned'}</dd></div>
        <div><dt>Supervisor Department</dt><dd>{supervisor?.department ?? 'Not recorded'}</dd></div>
        <div><dt>Admission Date</dt><dd>{formatAdmissionDate(student.admissionDate)}</dd></div>
        <div><dt>Status</dt><dd>{student.status}</dd></div>
      </dl>
    </section>
  )
}

export default StudentDetails
