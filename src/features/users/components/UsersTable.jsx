import { Eye, Pencil, UserRoundCheck, UserRoundX } from 'lucide-react'
import { getUserStatus } from '../validation/userValidation.js'

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase())
    .join('')
}

function formatDate(value) {
  if (!value) {
    return 'Not recorded'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Not recorded'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function UsersTable({ currentUserId, onEdit, onStatusChange, onView, users }) {
  if (users.length === 0) {
    return (
      <div className="user-empty-state" role="status">
        <h3>No users found</h3>
        <p>Try changing the search or filters to find an account.</p>
      </div>
    )
  }

  return (
    <div className="user-table-wrap">
      <table aria-label="User accounts" className="user-table">
        <thead>
          <tr>
            <th scope="col">User</th>
            <th scope="col">Email</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Created Date</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const status = getUserStatus(user)
            const isCurrentUser = user.id === currentUserId

            return (
              <tr key={user.id}>
                <td>
                  <div className="user-identity">
                    <span aria-hidden="true" className="user-avatar">{getInitials(user.name)}</span>
                    <span>{user.name}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`user-role-badge ${user.role.toLocaleLowerCase().replaceAll(/[^a-z]+/g, '-')}`}>
                    {user.role}
                  </span>
                </td>
                <td><span className={`user-status-badge ${status.toLocaleLowerCase()}`}>{status}</span></td>
                <td>{formatDate(user.createdAt)}</td>
                <td>
                  <div className="user-row-actions">
                    <button
                      aria-label={`View ${user.name}`}
                      className="user-action-button"
                      onClick={() => onView(user)}
                      type="button"
                    >
                      <Eye aria-hidden="true" size={16} />
                    </button>
                    <button
                      aria-label={`Edit ${user.name}`}
                      className="user-action-button"
                      onClick={() => onEdit(user)}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={16} />
                    </button>
                    {isCurrentUser ? (
                      <span className="user-current-account">Current account</span>
                    ) : (
                      <button
                        aria-label={`${status === 'Active' ? 'Deactivate' : 'Reactivate'} ${user.name}`}
                        className={`user-action-button ${status === 'Active' ? 'is-danger' : 'is-success'}`}
                        onClick={() => onStatusChange(user)}
                        type="button"
                      >
                        {status === 'Active'
                          ? <UserRoundX aria-hidden="true" size={16} />
                          : <UserRoundCheck aria-hidden="true" size={16} />}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default UsersTable
