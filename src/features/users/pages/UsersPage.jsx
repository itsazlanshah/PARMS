import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserRound,
  UserRoundX,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth.js'
import { USER_ROLES } from '../../../utils/permissions.js'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import DeactivateUserConfirmation from '../components/DeactivateUserConfirmation.jsx'
import UserDetails from '../components/UserDetails.jsx'
import UserForm from '../components/UserForm.jsx'
import UsersTable from '../components/UsersTable.jsx'
import {
  createUser,
  getUsers,
  setUserStatus,
  summarizeUsers,
  updateUser,
} from '../services/usersService.js'
import { getUserStatus, USER_STATUSES } from '../validation/userValidation.js'
import '../styles/users.css'

const userRoleOptions = Object.values(USER_ROLES)

function readUsersSafely(user) {
  try {
    return { users: getUsers(user), error: '' }
  } catch (error) {
    return { users: [], error: error.message || 'Unable to load user accounts.' }
  }
}

function UserSummaryCards({ summary }) {
  const cards = [
    { label: 'Total Users', value: summary.total, icon: Users },
    { label: 'Administrators', value: summary.administrators, icon: ShieldCheck },
    { label: 'Academic Coordinators', value: summary.coordinators, icon: UserRound },
    { label: 'Committee Members', value: summary.committeeMembers, icon: UserCheck },
    { label: 'Active Users', value: summary.active, icon: UserCheck },
    { label: 'Inactive Users', value: summary.inactive, icon: UserRoundX },
  ]

  return (
    <section aria-label="User account statistics" className="user-summary-grid">
      {cards.map(({ icon: Icon, label, value }) => (
        <article className="user-summary-card" key={label}>
          <div className="user-summary-icon"><Icon aria-hidden="true" size={18} /></div>
          <div>
            <p>{label}</p>
            <strong>{value}</strong>
          </div>
        </article>
      ))}
    </section>
  )
}

function UsersPage() {
  const { user, syncUser } = useAuth()
  const [initialData] = useState(() => readUsersSafely(user))
  const [users, setUsers] = useState(initialData.users)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formState, setFormState] = useState(null)
  const [viewedUser, setViewedUser] = useState(null)
  const [deactivatingUser, setDeactivatingUser] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [pageMessage, setPageMessage] = useState('')
  const [pageError, setPageError] = useState(initialData.error)

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()
    return users.filter((candidate) => {
      const matchesSearch = [candidate.name, candidate.email].some(
        (value) => value.toLocaleLowerCase().includes(query),
      )
      const matchesStatus = !statusFilter || getUserStatus(candidate) === statusFilter
      return matchesSearch &&
        (!roleFilter || candidate.role === roleFilter) &&
        matchesStatus
    })
  }, [roleFilter, searchQuery, statusFilter, users])

  const summary = useMemo(() => summarizeUsers(users), [users])

  function clearFeedback() {
    setPageMessage('')
    setPageError('')
  }

  function refreshUsers() {
    setUsers(getUsers(user))
  }

  function handleSave(userData) {
    clearFeedback()
    setSaveError('')

    try {
      if (formState.mode === 'edit') {
        const updatedUser = updateUser(user, formState.user.id, userData)
        syncUser(updatedUser)
        setPageMessage('User account updated successfully.')
      } else {
        createUser(user, userData)
        setPageMessage('User account created successfully.')
      }

      refreshUsers()
      setFormState(null)
      setViewedUser(null)
    } catch (error) {
      setSaveError(error.message || 'Unable to save this user account.')
    }
  }

  function handleStatusRequest(targetUser) {
    clearFeedback()
    setSaveError('')

    if (getUserStatus(targetUser) === 'Active') {
      setDeactivatingUser(targetUser)
      return
    }

    try {
      setUserStatus(user, targetUser.id, 'Active')
      refreshUsers()
      setPageMessage(`${targetUser.name} was reactivated successfully.`)
    } catch (error) {
      setPageError(error.message || 'Unable to reactivate this account.')
    }
  }

  function handleDeactivate() {
    clearFeedback()
    try {
      setUserStatus(user, deactivatingUser.id, 'Inactive')
      refreshUsers()
      setPageMessage(`${deactivatingUser.name} was deactivated successfully.`)
      setDeactivatingUser(null)
    } catch (error) {
      setPageError(error.message || 'Unable to deactivate this account.')
      setDeactivatingUser(null)
    }
  }

  function startAddUser() {
    clearFeedback()
    setSaveError('')
    setViewedUser(null)
    setFormState({ mode: 'add', user: null })
  }

  function startEditUser(targetUser) {
    clearFeedback()
    setSaveError('')
    setViewedUser(null)
    setFormState({ mode: 'edit', user: targetUser })
  }

  function handleViewUser(targetUser) {
    clearFeedback()
    setFormState(null)
    setViewedUser(targetUser)
  }

  function clearFilters() {
    setSearchQuery('')
    setRoleFilter('')
    setStatusFilter('')
  }

  const hasFilters = Boolean(searchQuery || roleFilter || statusFilter)

  return (
    <DashboardLayout showDashboardActions={false} title="User Management">
      <section aria-labelledby="users-heading" className="users-page">
        <header className="users-page-heading">
          <div>
            <h2 id="users-heading">User Management</h2>
            <p>Manage system users, roles, and account access.</p>
          </div>
          <button className="primary-button" onClick={startAddUser} type="button">
            <Plus aria-hidden="true" size={17} />
            Add User
          </button>
        </header>

        {pageMessage ? <p className="users-page-message" role="status">{pageMessage}</p> : null}
        {pageError ? <p className="users-page-error" role="alert">{pageError}</p> : null}

        <UserSummaryCards summary={summary} />

        {viewedUser ? (
          <UserDetails onClose={() => setViewedUser(null)} user={viewedUser} />
        ) : null}

        {formState ? (
          <UserForm
            existingUsers={users}
            onCancel={() => {
              setFormState(null)
              setSaveError('')
            }}
            onSave={handleSave}
            saveError={saveError}
            user={formState.user}
            userIsCurrent={formState.user?.id === user.id}
          />
        ) : null}

        <section aria-label="User accounts" className="content-card users-list-card">
          <div className="users-list-heading">
            <div>
              <h2>System Users</h2>
              <p>{filteredUsers.length} of {users.length} user accounts</p>
            </div>
          </div>

          <div className="user-filters">
            <label className="user-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search users"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by name or email..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <button
                  aria-label="Clear user search"
                  className="user-clear-search"
                  onClick={() => setSearchQuery('')}
                  type="button"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </label>

            <label className="user-filter">
              <span>Role</span>
              <select
                aria-label="Filter users by role"
                onChange={(event) => setRoleFilter(event.target.value)}
                value={roleFilter}
              >
                <option value="">All roles</option>
                {userRoleOptions.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </label>

            <label className="user-filter">
              <span>Account Status</span>
              <select
                aria-label="Filter users by status"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="">All statuses</option>
                {USER_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>

            <button
              className="secondary-button user-clear-filters"
              disabled={!hasFilters}
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          </div>

          <UsersTable
            currentUserId={user.id}
            onEdit={startEditUser}
            onStatusChange={handleStatusRequest}
            onView={handleViewUser}
            users={filteredUsers}
          />
        </section>
      </section>

      {deactivatingUser ? (
        <DeactivateUserConfirmation
          onCancel={() => setDeactivatingUser(null)}
          onConfirm={handleDeactivate}
          user={deactivatingUser}
        />
      ) : null}
    </DashboardLayout>
  )
}

export default UsersPage
