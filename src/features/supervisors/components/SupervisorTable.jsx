import { Eye, Pencil, Trash2 } from 'lucide-react'

function SupervisorTable({ onDelete, onEdit, onView, supervisors }) {
  if (supervisors.length === 0) {
    return (
      <div className="supervisor-empty-state" role="status">
        <h3>No supervisors found</h3>
        <p>Try changing your search or filters, or add a new supervisor record.</p>
      </div>
    )
  }

  return (
    <div className="supervisors-table-wrap">
      <table className="supervisors-table">
        <thead>
          <tr>
            <th scope="col">Supervisor ID</th>
            <th scope="col">Full Name</th>
            <th scope="col">Email</th>
            <th scope="col">Department</th>
            <th scope="col">Designation</th>
            <th scope="col">Specialization</th>
            <th scope="col">Contact Number</th>
            <th scope="col">Status</th>
            <th className="supervisor-action-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {supervisors.map((supervisor) => (
            <tr key={supervisor.id}>
              <td className="supervisor-id-cell">{supervisor.supervisorId}</td>
              <td className="supervisor-name-cell">{supervisor.fullName}</td>
              <td>{supervisor.email}</td>
              <td>{supervisor.department}</td>
              <td>{supervisor.designation}</td>
              <td>{supervisor.specialization}</td>
              <td>{supervisor.contactNumber}</td>
              <td>
                <span
                  className={`supervisor-status status-${supervisor.status
                    .toLocaleLowerCase()
                    .replaceAll(' ', '-')}`}
                >
                  {supervisor.status}
                </span>
              </td>
              <td>
                <div className="supervisor-row-actions">
                  <button
                    aria-label={`View ${supervisor.fullName}`}
                    className="supervisor-action-button"
                    onClick={() => onView(supervisor)}
                    type="button"
                  >
                    <Eye aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label={`Edit ${supervisor.fullName}`}
                    className="supervisor-action-button"
                    onClick={() => onEdit(supervisor)}
                    type="button"
                  >
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button
                    aria-label={`Delete ${supervisor.fullName}`}
                    className="supervisor-action-button is-danger"
                    onClick={() => onDelete(supervisor)}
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

export default SupervisorTable
