import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import {
  addReview,
  deleteReview,
  getReviews,
  updateReviewStatus,
} from '../features/reviews/services/reviewsService.js'
import { addStudent, deleteStudent, getStudents, updateStudent } from '../features/students/services/studentsService.js'
import { getDashboardData } from '../features/dashboard/services/dashboardService.js'
import { initializeDemoStorage, STORAGE_KEYS } from '../services/storageService.js'
import { USER_ROLES } from '../utils/permissions.js'

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(
    'parms_session',
    JSON.stringify({
      id: 'user-admin',
      name: 'Dr. Tariq Mahmood',
      email: 'admin@parms.demo',
      role: 'Administrator',
    }),
  )
  initializeDemoStorage()
})

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

function renderDashboard(path = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Dashboard route', () => {
  it('uses dashboard totals calculated from the seeded localStorage records', () => {
    const data = getDashboardData(new Date('2026-12-13T12:00:00'))
    expect(data.stats.map(({ value }) => value)).toEqual(['2', '2', '1', '0'])
    expect(data.reviewStatusData).toEqual([
      { label: 'Completed', value: 1, tone: 'success' },
      { label: 'Scheduled', value: 1, tone: 'info' },
    ])
    expect(data.upcomingReviews).toHaveLength(1)
    expect(data.upcomingReviews[0]).toMatchObject({
      id: 'review-001',
      programme: 'Ph.D. Computer Science',
      reviewType: 'Annual Progress Review',
      date: '2026-12-18',
      committee: 'Dr. Hamza Ali',
      status: 'Scheduled',
    })
  })

  it('renders data-driven dashboard metrics and actual upcoming review records', () => {
    renderDashboard()

    expect(screen.getByText('Academic Progress. Structured Reviews.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Welcome back, Admin' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Review Overview' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Upcoming Reviews' })).toBeInTheDocument()
    const cards = screen.getByRole('region', { name: 'Key postgraduate review metrics' })
    expect(within(cards).getByText('Total Postgraduate Students').closest('article'))
      .toHaveTextContent('2')
    expect(within(cards).getByText('Programmes Represented').closest('article')).toHaveTextContent('2')
    expect(within(cards).getByText('Scheduled Reviews').closest('article')).toHaveTextContent('1')
    expect(within(cards).getByText('Overdue Reviews').closest('article')).toHaveTextContent('0')
    expect(screen.getByText('Dr. Hamza Ali')).toBeInTheDocument()
    expect(screen.queryByText('1,428')).not.toBeInTheDocument()
  })

  it('updates student totals when a student is created and deleted while dashboard is mounted', () => {
    renderDashboard()
    const cards = screen.getByRole('region', { name: 'Key postgraduate review metrics' })
    const getStudentTotal = () =>
      within(within(cards).getByText('Total Postgraduate Students').closest('article'))
        .getByText('3')

    act(() => {
      addStudent({
        studentId: 'MS-DS-2026-003',
        fullName: 'Nadia Iqbal',
        email: 'nadia.iqbal@student.parms.demo',
        programme: 'MS/MPhil',
        department: 'Data Science',
        supervisorId: 'supervisor-001',
        admissionDate: '2026-09-01',
        status: 'Active',
      })
    })
    expect(getStudentTotal()).toBeInTheDocument()

    const createdStudent = getStudents().find((student) => student.studentId === 'MS-DS-2026-003')
    act(() => deleteStudent(createdStudent.id))
    expect(
      within(within(cards).getByText('Total Postgraduate Students').closest('article'))
        .getByText('2'),
    ).toBeInTheDocument()
  })

  it('updates scheduled review totals and upcoming list when a review is created and deleted', () => {
    renderDashboard()
    const cards = screen.getByRole('region', { name: 'Key postgraduate review metrics' })
    const reviewTable = screen.getByRole('table')

    act(() => {
      addReview({
        studentId: 'student-001',
        reviewType: 'Research Proposal',
        scheduledDate: '2026-12-20',
        scheduledTime: '13:00',
        venue: 'Room 12',
        committeeMemberIds: ['user-committee'],
      })
    })
    expect(
      within(within(cards).getByText('Scheduled Reviews').closest('article')).getByText('2'),
    ).toBeInTheDocument()
    expect(within(reviewTable).getByText('Research Proposal')).toBeInTheDocument()

    const newReview = getReviews().find((review) => review.reviewType === 'Research Proposal')
    act(() => deleteReview(newReview.id))
    expect(
      within(within(cards).getByText('Scheduled Reviews').closest('article')).getByText('1'),
    ).toBeInTheDocument()
    expect(within(reviewTable).queryByText('Research Proposal')).not.toBeInTheDocument()
  })

  it('updates programme, active-student, and review-status statistics after edits', () => {
    renderDashboard()
    const cards = screen.getByRole('region', { name: 'Key postgraduate review metrics' })
    const student = getStudents().find((record) => record.id === 'student-001')

    act(() => {
      updateStudent(student.id, {
        ...student,
        programme: 'MS/MPhil',
        department: 'Software Engineering',
        status: 'Completed',
      })
      updateReviewStatus('review-001', 'Completed')
    })

    expect(
      within(within(cards).getByText('Programmes Represented').closest('article')).getByText('1'),
    ).toBeInTheDocument()
    expect(
      within(within(cards).getByText('Total Postgraduate Students').closest('article'))
        .getByText('0 active'),
    ).toBeInTheDocument()
    expect(
      within(within(cards).getByText('Scheduled Reviews').closest('article')).getByText('0'),
    ).toBeInTheDocument()
    expect(screen.getByText('2 (100%)')).toBeInTheDocument()
  })

  it('classifies past scheduled reviews as overdue using their stored dates', () => {
    const reviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
    reviews[0].scheduledDate = '2026-12-12'
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews))

    const data = getDashboardData(new Date('2026-12-13T12:00:00'))
    expect(data.stats.find(({ label }) => label === 'Overdue Reviews').value).toBe('1')
    expect(data.reviewStatusData).toContainEqual({
      label: 'Overdue',
      value: 1,
      tone: 'error',
    })
    expect(data.upcomingReviews).toHaveLength(0)
  })

  it('uses recorded timestamps for recent activity and does not invent activity', () => {
    const data = getDashboardData(new Date('2026-12-13T12:00:00'))
    expect(data.recentActivities).toHaveLength(1)
    expect(data.recentActivities[0]).toMatchObject({
      title: 'Committee feedback was submitted.',
      detail: 'Bilal Ahmed · Thesis Evaluation',
      time: '20 Nov 2026',
    })
  })

  it('shows an unavailable value instead of a misleading zero when stored student data is invalid', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.setItem(STORAGE_KEYS.STUDENTS, '{bad-json')
    const data = getDashboardData(new Date('2026-12-13T12:00:00'))

    expect(data.stats[0].value).toBe('—')
    expect(data.errors).toContain(STORAGE_KEYS.STUDENTS)
  })

  it('filters upcoming reviews from the topbar search', () => {
    renderDashboard()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search upcoming reviews' }), {
      target: { value: 'Computer Science' },
    })

    expect(screen.getByText('Ph.D. Computer Science')).toBeInTheDocument()
    expect(screen.queryByText('MS/MPhil Software Engineering')).not.toBeInTheDocument()
  })

  it('opens and closes the mobile navigation', () => {
    const { container } = renderDashboard()
    const sidebar = screen.getByLabelText('Primary navigation')

    fireEvent.click(container.querySelector('.menu-button'))
    expect(sidebar).toHaveClass('is-open')

    fireEvent.click(sidebar.querySelector('.sidebar-close'))
    expect(sidebar).not.toHaveClass('is-open')
  })

  it.each([
    {
      id: 'user-coordinator',
      name: 'Ayesha Khan',
      email: 'coordinator@parms.demo',
      role: USER_ROLES.COORDINATOR,
      welcome: 'Welcome back, Ayesha Khan',
    },
    {
      id: 'user-committee',
      name: 'Dr. Hamza Ali',
      email: 'committee@parms.demo',
      role: USER_ROLES.COMMITTEE_MEMBER,
      welcome: 'Welcome back, Dr. Hamza Ali',
    },
  ])('preserves the appropriate dashboard for $role', (user) => {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user))
    renderDashboard()

    expect(screen.getByRole('heading', { name: user.welcome })).toBeInTheDocument()
    if (user.role === USER_ROLES.COMMITTEE_MEMBER) {
      expect(screen.getByRole('region', { name: 'My review statistics' })).toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Key postgraduate review metrics' }))
        .not.toBeInTheDocument()
    } else {
      expect(screen.getByRole('region', { name: 'Key postgraduate review metrics' }))
        .toBeInTheDocument()
    }
  })
})
