import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { DEMO_DATA } from '../data/demoData.js'
import { initializeDemoStorage, STORAGE_KEYS } from '../services/storageService.js'

const demoAccounts = [
  {
    email: 'admin@parms.demo',
    password: 'Admin123!',
    role: 'Administrator',
    greeting: 'Welcome back, Admin',
  },
  {
    email: 'coordinator@parms.demo',
    password: 'Coord123!',
    role: 'Academic Coordinator',
    greeting: 'Welcome back, Ayesha Khan',
  },
  {
    email: 'committee@parms.demo',
    password: 'Committee123!',
    role: 'Committee Member',
    greeting: 'Welcome back, Dr. Hamza Ali',
  },
]

function renderApp(initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function setSession(account) {
  const sessionByEmail = {
    'admin@parms.demo': {
      id: 'user-admin',
      name: 'Dr. Tariq Mahmood',
      email: account.email,
      role: account.role,
    },
    'coordinator@parms.demo': {
      id: 'user-coordinator',
      name: 'Ayesha Khan',
      email: account.email,
      role: account.role,
    },
    'committee@parms.demo': {
      id: 'user-committee',
      name: 'Dr. Hamza Ali',
      email: account.email,
      role: account.role,
    },
  }
  localStorage.setItem('parms_session', JSON.stringify(sessionByEmail[account.email]))
}

function submitLogin(email, password) {
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('demo authentication', () => {
  it.each(demoAccounts)('logs in as $role', ({ email, password, greeting }) => {
    renderApp()

    submitLogin(email, password)

    expect(screen.getByRole('heading', { name: greeting })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('parms_session')).email).toBe(email)
  })

  it('shows an error for invalid credentials', () => {
    renderApp()

    submitLogin('admin@parms.demo', 'wrong-password')

    expect(screen.getByRole('alert')).toHaveTextContent(
      'The email or password is incorrect.',
    )
    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
    expect(localStorage.getItem('parms_session')).toBeNull()
  })

  it('shows required-field and email validation messages', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter both your email address and password.')

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'not-an-email' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Admin123!' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.')
  })

  it('restores a saved session after remounting', () => {
    const app = renderApp()
    submitLogin('coordinator@parms.demo', 'Coord123!')
    expect(screen.getByRole('heading', { name: 'Welcome back, Ayesha Khan' })).toBeInTheDocument()

    app.unmount()
    renderApp('/dashboard')

    expect(screen.getByText('Ayesha Khan')).toBeInTheDocument()
  })

  it('logs out and clears the saved session', () => {
    setSession(demoAccounts[0])
    renderApp('/dashboard')

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
    expect(localStorage.getItem('parms_session')).toBeNull()
  })

  it('redirects an unauthenticated user from a protected route to login', () => {
    renderApp('/students')

    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
  })

  it('blocks a committee member from a coordinator route', () => {
    setSession(demoAccounts[2])
    renderApp('/students')

    expect(screen.getByRole('heading', { name: 'Welcome back, Dr. Hamza Ali' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Students' })).not.toBeInTheDocument()
  })

  it('blocks Committee Members from directly opening review outcomes', () => {
    setSession(demoAccounts[2])
    renderApp('/outcomes')

    expect(screen.getByRole('heading', { name: 'Welcome back, Dr. Hamza Ali' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Review Outcomes', level: 2 })).not.toBeInTheDocument()
  })

  it('allows a committee member to open an assigned review route directly', () => {
    setSession(demoAccounts[2])
    renderApp('/assigned-reviews')

    expect(screen.getByRole('heading', { name: 'My Assigned Reviews', level: 2 })).toBeInTheDocument()
  })

  it.each([
    {
      account: demoAccounts[0],
      visible: ['Dashboard', 'Students', 'Supervisors', 'Reviews', 'Feedback', 'Review Outcomes', 'Reports', 'User Management', 'Settings'],
      hidden: ['Assigned Reviews'],
    },
    {
      account: demoAccounts[1],
      visible: ['Dashboard', 'Students', 'Supervisors', 'Reviews', 'Feedback', 'Review Outcomes', 'Reports'],
      hidden: ['Assigned Reviews', 'User Management', 'Settings'],
    },
    {
      account: demoAccounts[2],
      visible: ['Dashboard', 'Assigned Reviews', 'Feedback'],
      hidden: ['Students', 'Supervisors', 'Reviews', 'Review Outcomes', 'Reports', 'User Management', 'Settings'],
    },
  ])('shows only $account.role navigation items', ({ account, visible, hidden }) => {
    setSession(account)
    renderApp('/dashboard')

    for (const label of visible) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
    for (const label of hidden) {
      expect(screen.queryByRole('link', { name: label })).not.toBeInTheDocument()
    }
  })

  it('redirects an authenticated user away from the login page', () => {
    setSession(demoAccounts[0])
    renderApp('/login')

    expect(screen.getByRole('heading', { name: 'Welcome back, Admin' })).toBeInTheDocument()
  })

  it('seeds missing records once and preserves existing stored records', () => {
    const savedStudents = [{ id: 'existing-student', name: 'Saved Student' }]
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(savedStudents))

    initializeDemoStorage()

    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS))).toEqual(savedStudents)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))).toEqual(DEMO_DATA.users)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPERVISORS))).toEqual(DEMO_DATA.supervisors)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))).toEqual(DEMO_DATA.reviews)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))).toEqual(DEMO_DATA.feedback)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))).toEqual([])
  })

  it('does not replace invalid stored records and continues using fallback demo accounts', () => {
    const corruptedUsers = '{invalid-json'
    localStorage.setItem(STORAGE_KEYS.USERS, corruptedUsers)
    vi.spyOn(console, 'error').mockImplementation(() => {})

    renderApp()

    expect(screen.getByRole('heading', { name: 'Sign in to PARMS' })).toBeInTheDocument()
    expect(screen.getByText('Academic Progress. Structured Reviews.')).toBeInTheDocument()
    expect(screen.queryByText('admin@parms.demo')).not.toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.USERS)).toBe(corruptedUsers)
  })
})
