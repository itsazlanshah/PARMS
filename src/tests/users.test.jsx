import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { DEMO_DATA } from '../data/demoData.js'
import {
  createUser,
  getUserSummary,
  getUsers,
  setUserStatus,
  updateUser,
} from '../features/users/services/usersService.js'
import { initializeDemoStorage, STORAGE_KEYS } from '../services/storageService.js'
import { USER_ROLES } from '../utils/permissions.js'

const administrator = {
  id: 'user-admin',
  name: 'Dr. Tariq Mahmood',
  email: 'admin@parms.demo',
  role: USER_ROLES.ADMINISTRATOR,
}

const coordinator = {
  id: 'user-coordinator',
  name: 'Ayesha Khan',
  email: 'coordinator@parms.demo',
  role: USER_ROLES.COORDINATOR,
}

const committeeMember = {
  id: 'user-committee',
  name: 'Dr. Hamza Ali',
  email: 'committee@parms.demo',
  role: USER_ROLES.COMMITTEE_MEMBER,
}

function setSession(user = administrator) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user))
}

function renderAt(path = '/users') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function enterNewUser({
  name = 'Sana Ibrahim',
  email = 'sana.ibrahim@parms.demo',
  password = 'Temporary123',
  confirmPassword = password,
  role = USER_ROLES.COMMITTEE_MEMBER,
} = {}) {
  fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: name } })
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Temporary Password'), { target: { value: password } })
  fireEvent.change(screen.getByLabelText('Confirm Password'), {
    target: { value: confirmPassword },
  })
  fireEvent.change(screen.getByRole('combobox', { name: 'Role' }), {
    target: { value: role },
  })
}

function submitUserForm(name = 'Add User') {
  const formRegion = screen.getByRole('region', { name })
  fireEvent.click(within(formRegion).getByRole('button', { name }))
}

beforeEach(() => {
  localStorage.clear()
  setSession()
  initializeDemoStorage()
})

afterEach(() => {
  localStorage.clear()
})

describe('user management access and display', () => {
  it('allows Administrators to view seeded accounts and calculated summary counts', () => {
    renderAt()

    expect(screen.getByRole('heading', { name: 'User Management', level: 2 })).toBeInTheDocument()
    const table = within(screen.getByRole('table', { name: 'User accounts' }))
    expect(table.getByText('Dr. Tariq Mahmood')).toBeInTheDocument()
    expect(table.getByText('Ayesha Khan')).toBeInTheDocument()
    expect(table.getByText('Dr. Hamza Ali')).toBeInTheDocument()
    expect(screen.queryByText('Admin123!')).not.toBeInTheDocument()

    const summary = screen.getByRole('region', { name: 'User account statistics' })
    expect(within(summary).getByText('Total Users')).toBeInTheDocument()
    expect(within(within(summary).getByText('Total Users').closest('article')).getByText('3'))
      .toBeInTheDocument()
    expect(within(summary).getByText('Administrators').closest('article')).toHaveTextContent('1')
    expect(within(summary).getByText('Academic Coordinators').closest('article')).toHaveTextContent('1')
    expect(within(summary).getByText('Committee Members').closest('article')).toHaveTextContent('1')
    expect(within(summary).getByText('Active Users').closest('article')).toHaveTextContent('3')
    expect(within(summary).getByText('Inactive Users').closest('article')).toHaveTextContent('0')
  })

  it.each([coordinator, committeeMember])('blocks $role from the user management route', (user) => {
    setSession(user)
    renderAt()

    expect(screen.queryByRole('heading', { name: 'User Management' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Welcome back/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'User Management' })).not.toBeInTheDocument()
  })

  it('redirects unauthenticated visitors to the login page', () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION)
    renderAt()

    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
  })

  it('searches by name or email and filters by role and account status', () => {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
    users[2].status = 'Inactive'
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
    renderAt()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), {
      target: { value: 'Ayesha' },
    })
    expect(screen.getByText('Ayesha Khan')).toBeInTheDocument()
    expect(screen.queryByText('Dr. Hamza Ali')).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), {
      target: { value: 'committee@parms.demo' },
    })
    expect(screen.getByText('Dr. Hamza Ali')).toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), {
      target: { value: '' },
    })
    fireEvent.change(screen.getByLabelText('Filter users by role'), {
      target: { value: USER_ROLES.COORDINATOR },
    })
    expect(screen.getByText('Ayesha Khan')).toBeInTheDocument()
    expect(screen.queryByText('Dr. Hamza Ali')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter users by role'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Filter users by status'), {
      target: { value: 'Inactive' },
    })
    expect(screen.getByText('Dr. Hamza Ali')).toBeInTheDocument()
    expect(screen.queryByText('Ayesha Khan')).not.toBeInTheDocument()
  })

  it('shows an empty state and clears applied search and filters', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), {
      target: { value: 'no matching user' },
    })
    expect(screen.getByRole('status')).toHaveTextContent('No users found')

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Ayesha Khan')).toBeInTheDocument()
  })

  it('shows user details without exposing the stored password', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'View Ayesha Khan' }))

    const details = screen.getByRole('region', { name: 'User Details' })
    expect(within(details).getByText('Ayesha Khan')).toBeInTheDocument()
    expect(within(details).getByText('coordinator@parms.demo')).toBeInTheDocument()
    expect(within(details).getByText('user-coordinator')).toBeInTheDocument()
    expect(within(details).getByText('Academic Coordinator')).toBeInTheDocument()
    expect(within(details).getByText('Active')).toBeInTheDocument()
    expect(within(details).getAllByText('Not recorded')).toHaveLength(2)
    expect(within(details).queryByText('Coord123!')).not.toBeInTheDocument()
  })
})

describe('user account creation and editing', () => {
  it('creates a normalized active account and allows it to sign in', () => {
    const app = renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add User' }))
    enterNewUser({ email: '  SANA.IBRAHIM@PARMS.DEMO  ' })
    submitUserForm()

    expect(screen.getByRole('status')).toHaveTextContent('User account created successfully.')
    const savedUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
      .find((user) => user.email === 'sana.ibrahim@parms.demo')
    expect(savedUser).toMatchObject({
      name: 'Sana Ibrahim',
      password: 'Temporary123',
      role: USER_ROLES.COMMITTEE_MEMBER,
      status: 'Active',
    })
    expect(savedUser.id).toBeTruthy()
    expect(savedUser.createdAt).toBeTruthy()
    expect(savedUser.updatedAt).toBeTruthy()

    app.unmount()
    localStorage.removeItem(STORAGE_KEYS.SESSION)
    renderAt('/login')
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'sana.ibrahim@parms.demo' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Temporary123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('heading', { name: 'Welcome back, Sana Ibrahim' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION))).not.toHaveProperty('password')
  })

  it('shows field-level errors for missing required fields', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add User' }))
    submitUserForm()

    expect(screen.getByText('Full name is required.')).toBeInTheDocument()
    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Temporary password is required.')).toBeInTheDocument()
    expect(screen.getByText('Confirm the temporary password.')).toBeInTheDocument()
    expect(screen.getByText('Select a valid user role.')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))).toHaveLength(3)
  })

  it('rejects invalid and case-insensitive duplicate email addresses', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add User' }))
    enterNewUser({ email: 'not-an-email' })
    submitUserForm()
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()

    enterNewUser({ email: ' ADMIN@PARMS.DEMO ' })
    submitUserForm()
    expect(screen.getByText('A user with this email address already exists.')).toBeInTheDocument()
  })

  it('rejects a short password and a password confirmation mismatch', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add User' }))
    enterNewUser({ password: 'short', confirmPassword: 'different' })
    submitUserForm()

    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
  })

  it('edits a user while preserving their ID and password', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Ayesha Khan' }))
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Ayesha Khan Updated' },
    })
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'AYESHA.UPDATED@PARMS.DEMO' },
    })
    fireEvent.change(screen.getByRole('combobox', { name: 'Role' }), {
      target: { value: USER_ROLES.COMMITTEE_MEMBER },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    const savedUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
      .find((user) => user.id === 'user-coordinator')
    expect(savedUser).toMatchObject({
      id: 'user-coordinator',
      name: 'Ayesha Khan Updated',
      email: 'ayesha.updated@parms.demo',
      role: USER_ROLES.COMMITTEE_MEMBER,
      password: 'Coord123!',
    })
    expect(savedUser.updatedAt).toBeTruthy()
    expect(screen.getByRole('status')).toHaveTextContent('User account updated successfully.')
  })

  it('rejects duplicate email addresses when editing', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Ayesha Khan' }))
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'ADMIN@PARMS.DEMO' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(screen.getByText('A user with this email address already exists.')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))[1].email)
      .toBe('coordinator@parms.demo')
  })

  it('keeps the active Administrator session synchronized after editing their profile', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Dr. Tariq Mahmood' }))
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Tariq Mahmood Updated' },
    })
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'tariq.updated@parms.demo' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION))).toEqual({
      id: 'user-admin',
      name: 'Tariq Mahmood Updated',
      email: 'tariq.updated@parms.demo',
      role: USER_ROLES.ADMINISTRATOR,
    })
    expect(screen.getAllByText('Tariq Mahmood Updated')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
  })

  it('disables role changes for the signed-in Administrator', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Edit Dr. Tariq Mahmood' }))

    expect(screen.getByRole('combobox', { name: 'Role' })).toBeDisabled()
  })
})

describe('user account status and safeguards', () => {
  it('confirms deactivation, preserves related review and feedback data, and supports reactivation', () => {
    const reviewsBefore = localStorage.getItem(STORAGE_KEYS.REVIEWS)
    const feedbackBefore = localStorage.getItem(STORAGE_KEYS.FEEDBACK)
    renderAt()

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate Dr. Hamza Ali' }))
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Dr. Hamza Ali')
    expect(screen.getByRole('alertdialog')).toHaveTextContent('committee@parms.demo')
    expect(screen.getByRole('alertdialog')).toHaveTextContent('no longer be able to log in')
    fireEvent.click(screen.getByRole('button', { name: 'Deactivate Account' }))

    expect(screen.getByRole('status')).toHaveTextContent('Dr. Hamza Ali was deactivated successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
      .find((user) => user.id === 'user-committee').status).toBe('Inactive')
    expect(localStorage.getItem(STORAGE_KEYS.REVIEWS)).toBe(reviewsBefore)
    expect(localStorage.getItem(STORAGE_KEYS.FEEDBACK)).toBe(feedbackBefore)

    fireEvent.click(screen.getByRole('button', { name: 'Reactivate Dr. Hamza Ali' }))
    expect(screen.getByRole('status')).toHaveTextContent('Dr. Hamza Ali was reactivated successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
      .find((user) => user.id === 'user-committee').status).toBe('Active')
  })

  it('rejects login and invalidates a saved session for an inactive account', () => {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
    users[2].status = 'Inactive'
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
    setSession(committeeMember)
    renderAt('/dashboard')

    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull()

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'committee@parms.demo' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Committee123!' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('This account is inactive.')
  })

  it('ends an existing session when the account is deactivated in another tab', () => {
    setSession(committeeMember)
    renderAt('/dashboard')
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
    users[2].status = 'Inactive'
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))

    fireEvent(
      window,
      new StorageEvent('storage', {
        key: STORAGE_KEYS.USERS,
        newValue: JSON.stringify(users),
      }),
    )

    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull()
  })

  it('prevents deactivating the last active Administrator', () => {
    expect(() => setUserStatus(administrator, administrator.id, 'Inactive'))
      .toThrow('The last active Administrator cannot be deactivated.')
  })

  it('prevents self-deactivation when another Administrator is active', () => {
    createUser(administrator, {
      name: 'Second Administrator',
      email: 'second.admin@parms.demo',
      password: 'Temporary123',
      confirmPassword: 'Temporary123',
      role: USER_ROLES.ADMINISTRATOR,
    })

    expect(() => setUserStatus(administrator, administrator.id, 'Inactive'))
      .toThrow('You cannot deactivate your own account.')
  })

  it('prevents demoting the only active Administrator', () => {
    const adminRecord = getUsers(administrator).find((user) => user.id === administrator.id)
    expect(() => updateUser(administrator, administrator.id, {
      name: adminRecord.name,
      email: adminRecord.email,
      role: USER_ROLES.COORDINATOR,
    })).toThrow('The last active Administrator cannot be demoted.')
    expect(getUsers(administrator).find((user) => user.id === administrator.id).role)
      .toBe(USER_ROLES.ADMINISTRATOR)

    expect(() => updateUser(coordinator, administrator.id, {
      name: adminRecord.name,
      email: adminRecord.email,
      role: USER_ROLES.COORDINATOR,
    })).toThrow('Only Administrators can manage user accounts.')
  })

  it('prevents an Administrator from changing their own role when others are active', () => {
    createUser(administrator, {
      name: 'Second Administrator',
      email: 'second.admin@parms.demo',
      password: 'Temporary123',
      confirmPassword: 'Temporary123',
      role: USER_ROLES.ADMINISTRATOR,
    })
    const adminRecord = getUsers(administrator).find((user) => user.id === administrator.id)

    expect(() => updateUser(administrator, administrator.id, {
      name: adminRecord.name,
      email: adminRecord.email,
      role: USER_ROLES.COORDINATOR,
    })).toThrow('You cannot change your own Administrator role.')
  })

  it('keeps account changes after unmounting and remounting', () => {
    const app = renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add User' }))
    enterNewUser()
    submitUserForm()
    app.unmount()

    renderAt()
    expect(screen.getByText('Sana Ibrahim')).toBeInTheDocument()
    expect(getUserSummary(administrator).total).toBe(4)
  })

  it('treats legacy accounts without a status field as active and preserves seeded records', () => {
    const originalUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))
    expect(originalUsers).toEqual(DEMO_DATA.users)
    expect(getUserSummary(administrator)).toMatchObject({ total: 3, active: 3, inactive: 0 })
    expect(originalUsers.every(
      (user) => !Object.prototype.hasOwnProperty.call(user, 'status'),
    )).toBe(true)
  })

  it('restricts user service operations to Administrators', () => {
    expect(() => getUsers(coordinator)).toThrow('Only Administrators can manage user accounts.')
    expect(() => createUser(committeeMember, {}))
      .toThrow('Only Administrators can manage user accounts.')
  })
})
