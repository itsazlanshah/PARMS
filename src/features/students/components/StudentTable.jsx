import { Eye, Pencil, Trash2 } from 'lucide-react'

function StudentTable({ onDelete, onEdit, onView, students, supervisorsById }) {
  if (students.length === 0) {
    return (
      <div className="student-empty-state" role="status">
        <h3>No students found</h3>
        <p>Try changing your search or filters, or add a new student record.</p>
      </div>
    )
  }

  return (
    <div className="students-table-wrap">
      <table className="students-table">
        <thead>
          <tr>
            <th scope="col">Student ID</th>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Programme</th>
            <th scope="col">Supervisor</th>
            <th scope="col">Status</th>
            <th className="student-action-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td className="student-id-cell">{student.studentId}</td>
              <td className="student-name-cell">{student.fullName}</td>
              <td>{student.email}</td>
              <td>{student.programme}</td>
              <td>{supervisorsById.get(student.supervisorId)?.name ?? 'Unassigned'}</td>
              <td>
                <span className={`student-status status-${student.status.toLocaleLowerCase().replaceAll(' ', '-')}`}>
                  {student.status}
                </span>
              </td>
              <td>
                <div className="student-row-actions">
                  <button
                    aria-label={`View ${student.fullName}`}
                    className="student-action-button"
                    onClick={() => onView(student)}
                    type="button"
                  >
                    <Eye aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label={`Edit ${student.fullName}`}
                    className="student-action-button"
                    onClick={() => onEdit(student)}
                    type="button"
                  >
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label={`Delete ${student.fullName}`}
                    className="student-action-button is-danger"
                    onClick={() => onDelete(student)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default StudentTable
