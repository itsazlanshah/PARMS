function DeleteStudentConfirmation({ onCancel, onConfirm, reviewCount, student }) {
  return (
    <div className="student-dialog-backdrop">
      <section
        aria-labelledby="delete-student-heading"
        aria-modal="true"
        className="student-delete-dialog"
        role="alertdialog"
      >
        <h2 id="delete-student-heading">Delete student?</h2>
        <p>
          This will permanently delete {student.fullName} ({student.studentId}).
        </p>
        {reviewCount > 0 ? (
          <p>
            {reviewCount} associated review {reviewCount === 1 ? 'record will' : 'records will'} be
            retained with a student snapshot.
          </p>
        ) : null}
        <div className="student-form-actions">
          <button autoFocus className="secondary-button" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="danger-button" onClick={onConfirm} type="button">
            Delete Student
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteStudentConfirmation
