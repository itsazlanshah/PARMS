import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import {
  getDefaultSettings,
  getSettings,
  saveSettings,
} from '../features/settings/services/settingsService.js'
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

function renderAt(path = '/settings') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  setSession()
  initializeDemoStorage()
})

afterEach(() => {
  localStorage.clear()
})

describe('settings page access and display', () => {
  it('renders default settings and the signed-in administrator account details', () => {
    renderAt()

    expect(screen.getByRole('heading', { name: 'System Settings' })).toBeInTheDocument()
    expect(screen.getByLabelText('System name')).toHaveValue('PARMS')
    expect(screen.getByLabelText('Institution name')).toHaveValue('Bahria University')
    expect(screen.getByLabelText('Academic year')).toHaveValue(getDefaultSettings().academicYear)
    expect(screen.getByLabelText('Default review duration (minutes)')).toHaveValue(60)
    expect(screen.getByLabelText('Enable review reminders')).toBeChecked()
    expect(screen.getByLabelText('Remind me (days before review)')).toHaveValue(7)

    const account = screen.getByRole('region', { name: 'Account Information' })
    expect(within(account).getByText(administrator.name)).toBeInTheDocument()
    expect(within(account).getByText(administrator.email)).toBeInTheDocument()
    expect(within(account).getByText(USER_ROLES.ADMINISTRATOR)).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.SETTINGS)).toBeNull()
  })

  it.each([coordinator, committeeMember])(
    'redirects $role from Settings and hides its navigation item',
    (user) => {
      setSession(user)
      renderAt()

      expect(screen.queryByRole('heading', { name: 'System Settings' })).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: `Welcome back, ${user.name}` }))
        .toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument()
    },
  )

  it('also restricts settings service operations to Administrators', () => {
    expect(() => getSettings(coordinator)).toThrow(
      'Only Administrators can manage system settings.',
    )
    expect(() => saveSettings(committeeMember, getDefaultSettings())).toThrow(
      'Only Administrators can manage system settings.',
    )
  })
})

describe('settings persistence and validation', () => {
  it('saves settings and restores them after unmounting and remounting', () => {
    const app = renderAt()
    fireEvent.change(screen.getByLabelText('System name'), {
      target: { value: 'PARMS Academic Portal' },
    })
    fireEvent.change(screen.getByLabelText('Academic year'), {
      target: { value: '2027-2028' },
    })
    fireEvent.change(screen.getByLabelText('Default review duration (minutes)'), {
      target: { value: '90' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }))

    expect(screen.getByRole('status')).toHaveTextContent('Settings saved successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS))).toMatchObject({
      systemName: 'PARMS Academic Portal',
      academicYear: '2027-2028',
      defaultReviewDuration: 90,
    })

    app.unmount()
    renderAt()
    expect(screen.getByLabelText('System name')).toHaveValue('PARMS Academic Portal')
    expect(screen.getByLabelText('Academic year')).toHaveValue('2027-2028')
    expect(screen.getByLabelText('Default review duration (minutes)')).toHaveValue(90)
  })

  it('rejects invalid required values and academic year formats', () => {
    renderAt()
    fireEvent.change(screen.getByLabelText('System name'), { target: { value: '  ' } })
    fireEvent.change(screen.getByLabelText('Academic year'), { target: { value: '2026-2028' } })
    fireEvent.change(screen.getByLabelText('Default review duration (minutes)'), {
      target: { value: '10' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }))

    expect(screen.getByText('System name is required.')).toBeInTheDocument()
    expect(screen.getByText(/Enter an academic year in YYYY-YYYY format/)).toBeInTheDocument()
    expect(screen.getByText(/Review duration must be a whole number/)).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.SETTINGS)).toBeNull()
  })

  it('confirms resetting saved settings to defaults', () => {
    saveSettings(administrator, {
      ...getDefaultSettings(),
      systemName: 'Custom PARMS',
      reviewRemindersEnabled: false,
    })
    renderAt()

    fireEvent.click(screen.getByRole('button', { name: 'Reset to Defaults' }))
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveTextContent('Reset settings to defaults?')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Reset Settings' }))

    expect(screen.getByRole('status')).toHaveTextContent('Settings reset to defaults.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS))).toEqual(getDefaultSettings())
    expect(screen.getByLabelText('System name')).toHaveValue('PARMS')
    expect(screen.getByLabelText('Enable review reminders')).toBeChecked()
  })
})
