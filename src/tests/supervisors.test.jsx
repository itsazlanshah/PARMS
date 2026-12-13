import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { STORAGE_KEYS } from '../services/storageService.js'
import { deleteSupervisor } from '../features/supervisors/services/supervisorsService.js'

function setSession(role = 'Administrator') {
  const sessionByRole = {
    Administrator: {
      id: 'user-admin',
      name: 'Dr. Tariq Mahmood',
      email: 'admin@parms.demo',
      role,
    },
    'Academic Coordinator': {
      id: 'user-coordinator',
      name: 'Ayesha Khan',
      email: 'coordinator@parms.demo',
      role,
    },
    'Committee Member': {
      id: 'user-committee',
      name: 'Dr. Hamza Ali',
      email: 'committee@parms.demo',
      role,
    },
  }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionByRole[role]))
}

function renderAt(path = '/supervisors') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function enterSupervisorDetails({
  supervisorId = 'SUP-DS-003',
  fullName = 'Dr. Farah Noor',
  email = 'farah.noor@parms.demo',
  contactNumber = '+92 302 123 4567',
} = {}) {
  const form = within(screen.getByRole('region', { name: 'Add Supervisor' }))
  fireEvent.change(form.getByLabelText('Supervisor ID'), { target: { value: supervisorId } })
  fireEvent.change(form.getByLabelText('Full Name'), { target: { value: fullName } })
  fireEvent.change(form.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(form.getByLabelText('Department'), { target: { value: 'Data Science' } })
  fireEvent.change(form.getByLabelText('Designation'), { target: { value: 'Professor' } })
  fireEvent.change(form.getByLabelText('Specialization'), {
    target: { value: 'Applied Data Science' },
  })
  fireEvent.change(form.getByLabelText('Contact Number'), {
    target: { value: contactNumber },
  })
  fireEvent.change(form.getByLabelText('Status'), { target: { value: 'Active' } })
}

function submitSupervisorForm(buttonName = 'Add Supervisor') {
  fireEvent.click(
    within(screen.getByRole('region', { name: buttonName })).getByRole('button', {
      name: buttonName,
    }),
  )
}

beforeEach(() => {
  localStorage.clear()
  setSession()
})

afterEach(() => {
  localStorage.clear()
})

describe('supervisor management', () => {
  it('renders seeded supervisor records and all requested columns', () => {
    renderAt()

    expect(screen.getByRole('heading', { name: 'Supervisors Management' })).toBeInTheDocument()
    expect(screen.getByText('SUP-CS-001')).toBeInTheDocument()
    expect(screen.getByText('Dr. Sana Rahman')).toBeInTheDocument()
    expect(screen.getByText('Dr. Imran Shah')).toBeInTheDocument()

    for (const column of [
      'Supervisor ID',
      'Full Name',
      'Email',
      'Department',
      'Designation',
      'Specialization',
      'Contact Number',
      'Status',
      'Actions',
    ]) {
      expect(screen.getByRole('columnheader', { name: column })).toBeInTheDocument()
    }
  })

  it('adds a supervisor and stores all fields in localStorage', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Supervisor' }))
    enterSupervisorDetails()
    submitSupervisorForm()

    expect(screen.getByText('Dr. Farah Noor')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Supervisor added successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPERVISORS))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          supervisorId: 'SUP-DS-003',
          fullName: 'Dr. Farah Noor',
          email: 'farah.noor@parms.demo',
          department: 'Data Science',
          designation: 'Professor',
          specialization: 'Applied Data Science',
          contactNumber: '+92 302 123 4567',
          status: 'Active',
        }),
      ]),
    )
  })

  it('shows complete supervisor details and associated students', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /SUP-CS-001/ })
    fireEvent.click(within(row).getByRole('button', { name: 'View Dr. Sana Rahman' }))

    const details = screen.getByRole('region', { name: 'Supervisor Details' })
    expect(within(details).getByText('Artificial Intelligence and Machine Learning')).toBeInTheDocument()
    expect(within(details).getByText('+92 300 1234567')).toBeInTheDocument()
    expect(within(details).getByText('Amina Yusuf')).toBeInTheDocument()
  })

  it('edits supervisor details and updates the student table and supervisor selector', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /SUP-CS-001/ })
    fireEvent.click(within(row).getByRole('button', { name: 'Edit Dr. Sana Rahman' }))
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Dr. Sana Rahman Updated' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(screen.getByText('Dr. Sana Rahman Updated')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPERVISORS))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'supervisor-001',
          supervisorId: 'SUP-CS-001',
          name: 'Dr. Sana Rahman Updated',
          fullName: 'Dr. Sana Rahman Updated',
        }),
      ]),
    )

    fireEvent.click(screen.getByRole('link', { name: 'Students' }))
    expect(screen.getByRole('row', { name: /Dr\. Sana Rahman Updated/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add Student' }))
    expect(
      within(screen.getByRole('region', { name: 'Add Student' })).getByRole('option', {
        name: /Dr\. Sana Rahman Updated/,
      }),
    ).toBeInTheDocument()
  })

  it('prevents deletion while students are assigned and keeps a service-level guard', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /SUP-CS-001/ })
    fireEvent.click(within(row).getByRole('button', { name: 'Delete Dr. Sana Rahman' }))

    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveTextContent('1 student is currently assigned')
    expect(within(dialog).getByRole('button', { name: 'Delete Supervisor' })).toBeDisabled()
    expect(() => deleteSupervisor('supervisor-001')).toThrow(/Unassign those students/)

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.getByText('Dr. Sana Rahman')).toBeInTheDocument()
  })

  it('deletes an unassigned supervisor after confirmation', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Supervisor' }))
    enterSupervisorDetails()
    submitSupervisorForm()

    const row = screen.getByRole('row', { name: /SUP-DS-003/ })
    fireEvent.click(within(row).getByRole('button', { name: 'Delete Dr. Farah Noor' }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete Supervisor' }))

    expect(screen.queryByText('Dr. Farah Noor')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Supervisor record deleted successfully.')
  })

  it('validates duplicate Supervisor IDs and email addresses', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Supervisor' }))
    enterSupervisorDetails({
      supervisorId: ' sup-cs-001 ',
      email: 'farah.noor@parms.demo',
    })
    submitSupervisorForm()
    expect(
      screen.getByText('A supervisor with this Supervisor ID already exists.'),
    ).toBeInTheDocument()

    const form = within(screen.getByRole('region', { name: 'Add Supervisor' }))
    fireEvent.change(form.getByLabelText('Supervisor ID'), {
      target: { value: 'SUP-DS-003' },
    })
    fireEvent.change(form.getByLabelText('Email'), {
      target: { value: ' SANA.RAHMAN@PARMS.DEMO ' },
    })
    submitSupervisorForm()
    expect(
      screen.getByText('A supervisor with this email address already exists.'),
    ).toBeInTheDocument()
  })

  it('validates contact number format and required fields', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Supervisor' }))
    enterSupervisorDetails({ contactNumber: '12-ab' })
    submitSupervisorForm()

    expect(screen.getByText('Enter a valid contact number with 7 to 15 digits.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Contact Number'), { target: { value: '' } })
    fireEvent.change(
      within(screen.getByRole('region', { name: 'Add Supervisor' })).getByLabelText('Department'),
      { target: { value: '' } },
    )
    submitSupervisorForm()
    expect(screen.getByText('Contact number is required.')).toBeInTheDocument()
    expect(screen.getByText('Department is required.')).toBeInTheDocument()
  })

  it('searches and filters by department/status and clears filters', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search supervisors' }), {
      target: { value: 'SUP-SE-002' },
    })
    expect(screen.getByText('Dr. Imran Shah')).toBeInTheDocument()
    expect(screen.queryByText('Dr. Sana Rahman')).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search supervisors' }), {
      target: { value: '' },
    })
    fireEvent.change(screen.getByLabelText('Filter by department'), {
      target: { value: 'Software Engineering' },
    })
    fireEvent.change(screen.getByLabelText('Filter by supervisor status'), {
      target: { value: 'On Leave' },
    })
    expect(screen.getByText('Dr. Imran Shah')).toBeInTheDocument()
    expect(screen.queryByText('Dr. Sana Rahman')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Dr. Sana Rahman')).toBeInTheDocument()
    expect(screen.getByText('Dr. Imran Shah')).toBeInTheDocument()
  })

  it('shows the empty state when no supervisors match the filters', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search supervisors' }), {
      target: { value: 'no matching supervisor' },
    })

    expect(screen.getByRole('status')).toHaveTextContent('No supervisors found')
  })

  it('restores added supervisors after remounting', () => {
    const app = renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Supervisor' }))
    enterSupervisorDetails()
    submitSupervisorForm()
    app.unmount()

    renderAt()

    expect(screen.getByText('Dr. Farah Noor')).toBeInTheDocument()
  })

  it('allows coordinator access and blocks committee-member route access', () => {
    const app = renderAt()
    expect(screen.getByRole('heading', { name: 'Supervisors Management' })).toBeInTheDocument()
    app.unmount()

    localStorage.clear()
    setSession('Committee Member')
    renderAt()

    expect(screen.getByRole('heading', { name: 'Welcome back, Dr. Hamza Ali' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Supervisors Management' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Supervisors' })).not.toBeInTheDocument()
  })

  it('shows an explicit message when student records have no available supervisors', () => {
    localStorage.setItem(STORAGE_KEYS.SUPERVISORS, JSON.stringify([]))
    renderAt('/students')
    fireEvent.click(screen.getByRole('button', { name: 'Add Student' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'No supervisors are available. Add a supervisor before saving a student record.',
    )
  })
})
