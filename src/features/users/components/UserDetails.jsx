import { getUserStatus } from '../validation/userValidation.js'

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
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(date)
}

function UserDetails({ onClose, user }) {
  return (
    <section aria-label="User Details" className="content-card user-details">
      <header className="section-header">
        <div>
          <h2>User Details</h2>
          <p>Account information for {user.name}.</p>
        </div>
        <button className="secondary-button" onClick={onClose} type="button">
          Close details
        </button>
      </header>

      <dl className="user-details-grid">
        <div><dt>Full Name</dt><dd>{user.name}</dd></div>
        <div><dt>Email Address</dt><dd>{user.email}</dd></div>
        <div><dt>Role</dt><dd>{user.role}</dd></div>
        <div><dt>Account Status</dt><dd>{getUserStatus(user)}</dd></div>
        <div><dt>User ID</dt><dd>{user.id}</dd></div>
        <div><dt>Account Creation Date</dt><dd>{formatDate(user.createdAt)}</dd></div>
        <div><dt>Last Updated Date</dt><dd>{formatDate(user.updatedAt)}</dd></div>
      </dl>
    </section>
  )
}

export default UserDetails
