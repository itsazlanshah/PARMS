function DeleteSupervisorConfirmation({ assignedStudents, onCancel, onConfirm, supervisor }) {
  const hasAssignedStudents = assignedStudents.length > 0

  return (
    <div className="supervisor-dialog-backdrop">
      <section
        aria-labelledby="delete-supervisor-heading"
        aria-modal="true"
        className="supervisor-delete-dialog"
        role="alertdialog"
      >
        <h2 id="delete-supervisor-heading">Delete supervisor?</h2>
        <p>
          This will permanently delete {supervisor.fullName} ({supervisor.supervisorId}).
        </p>
        {hasAssignedStudents ? (
          <div className="supervisor-assignment-warning" role="alert">
            <strong>Deletion is unavailable.</strong>
            <span>
              {assignedStudents.length} student{assignedStudents.length === 1 ? ' is' : 's are'}{' '}
              currently assigned to this supervisor. Unassign those students before deleting this
              record.
            </span>
            <ul>
              {assignedStudents.map((student) => (
                <li key={student.id}>{student.fullName} ({student.studentId})</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="supervisor-form-actions">
          <button autoFocus className="secondary-button" onClick={onCancel} type="button">
            {hasAssignedStudents ? 'Close' : 'Cancel'}
          </button>
          <button
            className="danger-button"
            disabled={hasAssignedStudents}
            onClick={onConfirm}
            type="button"
          >
            Delete Supervisor
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteSupervisorConfirmation
