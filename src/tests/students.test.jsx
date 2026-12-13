import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { STORAGE_KEYS } from '../services/storageService.js'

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

function renderAt(path = '/students') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function enterStudentDetails({
  studentId = 'MPhil-DS-2026-009',
  fullName = 'Nadia Iqbal',
  email = 'nadia.iqbal@student.parms.demo',
} = {}) {
  const form = within(screen.getByRole('region', { name: 'Add Student' }))
  fireEvent.change(form.getByLabelText('Student ID'), { target: { value: studentId } })
  fireEvent.change(form.getByLabelText('Full Name'), { target: { value: fullName } })
  fireEvent.change(form.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(form.getByLabelText('Programme'), { target: { value: 'MS/MPhil' } })
  fireEvent.change(form.getByLabelText('Department'), {
    target: { value: 'Data Science' },
  })
  fireEvent.change(form.getByLabelText('Supervisor'), {
    target: { value: 'supervisor-001' },
  })
  fireEvent.change(form.getByLabelText('Admission Date'), {
    target: { value: '2026-09-01' },
  })
  fireEvent.change(form.getByLabelText('Status'), { target: { value: 'Active' } })
}

beforeEach(() => {
  localStorage.clear()
  setSession()
})

afterEach(() => {
  localStorage.clear()
})

describe('student management', () => {
  it('displays the seeded student records and required table columns', () => {
    renderAt()

    expect(screen.getByRole('heading', { name: 'Student Management' })).toBeInTheDocument()
    expect(screen.getByText('PHD-CS-2025-014')).toBeInTheDocument()
    expect(screen.getByText('Amina Yusuf')).toBeInTheDocument()
    expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument()

    for (const column of [
      'Student ID',
      'Name',
      'Email',
      'Programme',
      'Supervisor',
      'Status',
      'Actions',
    ]) {
      expect(screen.getByRole('columnheader', { name: column })).toBeInTheDocument()
    }
  })

  it('adds a student and saves the record to localStorage', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Student' }))
    enterStudentDetails()
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Add Student' })).getByRole('button', {
        name: 'Add Student',
      }),
    )

    expect(screen.getByText('Nadia Iqbal')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Student added successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          studentId: 'MPhil-DS-2026-009',
          fullName: 'Nadia Iqbal',
          programme: 'MS/MPhil',
          department: 'Data Science',
          supervisorId: 'supervisor-001',
        }),
      ]),
    )
  })

  it('edits an existing student record', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /PHD-CS-2025-014/ })
    fireEvent.click(within(row).getByRole('button', { name: 'Edit Amina Yusuf' }))

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Amina Yusuf Updated' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(screen.getByText('Amina Yusuf Updated')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'student-001',
          fullName: 'Amina Yusuf Updated',
          name: 'Amina Yusuf Updated',
        }),
      ]),
    )
  })

  it('shows complete student details', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /PHD-CS-2025-014/ })
    fireEvent.click(within(row).getByRole('button', { name: 'View Amina Yusuf' }))

    expect(screen.getByRole('heading', { name: 'Student Details' })).toBeInTheDocument()
    const details = screen.getByRole('region', { name: 'Student Details' })
    expect(within(details).getByText('Dr. Sana Rahman')).toBeInTheDocument()
    expect(within(details).getByText('01 Sept 2025')).toBeInTheDocument()
  })

  it('confirms deletion and preserves linked review history as a student snapshot', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /PHD-CS-2025-014/ })
    fireEvent.click(within(row).getByRole('button', { name: 'Delete Amina Yusuf' }))

    expect(screen.getByRole('alertdialog')).toHaveTextContent('1 associated review record will')
    fireEvent.click(screen.getByRole('button', { name: 'Delete Student' }))

    expect(screen.queryByText('Amina Yusuf')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Student record deleted successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS))).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'student-001' })]),
    )
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          studentId: null,
          studentSnapshot: expect.objectContaining({
            studentId: 'PHD-CS-2025-014',
            fullName: 'Amina Yusuf',
          }),
        }),
      ]),
    )
  })

  it('rejects duplicate Student IDs', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Student' }))
    enterStudentDetails({
      studentId: ' phd-cs-2025-014 ',
      fullName: 'Duplicate Record',
      email: 'duplicate@student.parms.demo',
    })
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Add Student' })).getByRole('button', {
        name: 'Add Student',
      }),
    )

    expect(screen.getByText('A student with this Student ID already exists.')).toBeInTheDocument()
    expect(screen.queryByText('Duplicate Record')).not.toBeInTheDocument()
  })

  it('searches and filters by programme and status', () => {
    renderAt()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search students' }), {
      target: { value: 'Amina' },
    })
    expect(screen.getByText('Amina Yusuf')).toBeInTheDocument()
    expect(screen.queryByText('Bilal Ahmed')).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search students' }), {
      target: { value: '' },
    })
    fireEvent.change(screen.getByLabelText('Filter by programme'), {
      target: { value: 'MS/MPhil' },
    })
    expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument()
    expect(screen.queryByText('Amina Yusuf')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by status'), {
      target: { value: 'On Leave' },
    })
    expect(screen.getByText('Bilal Ahmed')).toBeInTheDocument()
  })

  it('restores added students after remounting the app', () => {
    const app = renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Add Student' }))
    enterStudentDetails()
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Add Student' })).getByRole('button', {
        name: 'Add Student',
      }),
    )
    app.unmount()

    renderAt()

    expect(screen.getByText('Nadia Iqbal')).toBeInTheDocument()
  })

  it('allows coordinators to manage students and blocks committee members', () => {
    const coordinatorApp = renderAt()
    expect(screen.getByRole('heading', { name: 'Student Management' })).toBeInTheDocument()
    coordinatorApp.unmount()

    localStorage.clear()
    setSession('Committee Member')
    renderAt('/students')

    expect(screen.getByRole('heading', { name: 'Welcome back, Dr. Hamza Ali' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Student Management' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Students' })).not.toBeInTheDocument()
  })
})
