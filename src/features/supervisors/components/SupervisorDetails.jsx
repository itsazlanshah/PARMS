function SupervisorDetails({ onClose, students, supervisor }) {
  return (
    <section
      aria-labelledby="supervisor-details-heading"
      className="content-card supervisor-details"
    >
      <header className="section-header">
        <div>
          <h2 id="supervisor-details-heading">Supervisor Details</h2>
          <p>Complete record for {supervisor.fullName}</p>
        </div>
        <button className="secondary-button" onClick={onClose} type="button">
          Close details
        </button>
      </header>

      <dl className="supervisor-details-grid">
        <div><dt>Supervisor ID</dt><dd>{supervisor.supervisorId}</dd></div>
        <div><dt>Full Name</dt><dd>{supervisor.fullName}</dd></div>
        <div><dt>Email</dt><dd>{supervisor.email}</dd></div>
        <div><dt>Department</dt><dd>{supervisor.department}</dd></div>
        <div><dt>Designation</dt><dd>{supervisor.designation}</dd></div>
        <div><dt>Specialization</dt><dd>{supervisor.specialization}</dd></div>
        <div><dt>Contact Number</dt><dd>{supervisor.contactNumber}</dd></div>
        <div><dt>Status</dt><dd>{supervisor.status}</dd></div>
      </dl>

      <div className="associated-students">
        <h3>Associated Students ({students.length})</h3>
        {students.length > 0 ? (
          <ul>
            {students.map((student) => (
              <li key={student.id}>
                <span className="associated-student-id">{student.studentId}</span>
                <span>{student.fullName}</span>
                <span>{student.programme}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No students are currently assigned to this supervisor.</p>
        )}
      </div>
    </section>
  )
}

export default SupervisorDetails
