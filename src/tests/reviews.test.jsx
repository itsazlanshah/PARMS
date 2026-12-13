import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { DEMO_DATA } from '../data/demoData.js'
import { STORAGE_KEYS } from '../services/storageService.js'
import { validateReview } from '../features/reviews/validation/reviewValidation.js'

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

function renderAt(path = '/reviews') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function enterReviewDetails({
  studentId = 'student-001',
  reviewType = 'Progress Review',
  scheduledDate = '2027-01-15',
  scheduledTime = '10:30',
  venue = 'Research Hall 2',
} = {}) {
  const form = within(screen.getByRole('region', { name: /^(Schedule a Review|Edit Review)$/ }))
  fireEvent.change(form.getByLabelText('Student'), { target: { value: studentId } })
  fireEvent.change(form.getByLabelText('Review Type'), { target: { value: reviewType } })
  fireEvent.change(form.getByLabelText('Review Date'), { target: { value: scheduledDate } })
  fireEvent.change(form.getByLabelText('Review Time'), { target: { value: scheduledTime } })
  fireEvent.change(form.getByLabelText('Venue'), { target: { value: venue } })
  fireEvent.click(form.getByRole('checkbox', { name: 'Dr. Hamza Ali' }))
}

function submitReviewForm(buttonName = 'Schedule Review') {
  fireEvent.click(
    within(screen.getByRole('region', { name: /^(Schedule a Review|Edit Review)$/ })).getByRole('button', {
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

describe('review scheduling', () => {
  it('renders seeded legacy records with all requested table columns', () => {
    renderAt()

    expect(screen.getByRole('heading', { name: 'Review Scheduling' })).toBeInTheDocument()
    const table = within(screen.getByRole('table'))
    expect(table.getByText('review-001')).toBeInTheDocument()
    expect(table.getByText('Annual Progress Review')).toBeInTheDocument()
    expect(table.getByText('Amina Yusuf')).toBeInTheDocument()
    expect(table.getByText('Dr. Sana Rahman')).toBeInTheDocument()

    for (const column of [
      'Review ID',
      'Student Name',
      'Student ID',
      'Programme',
      'Supervisor',
      'Review Type',
      'Scheduled Date',
      'Scheduled Time',
      'Venue',
      'Status',
      'Actions',
    ]) {
      expect(screen.getByRole('columnheader', { name: column })).toBeInTheDocument()
    }
  })

  it('schedules a review and persists student and committee user IDs', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Review' }))
    enterReviewDetails()
    const form = within(screen.getByRole('region', { name: 'Schedule a Review' }))
    expect(form.getByLabelText('Student')).toHaveValue('student-001')
    expect(form.getByLabelText('Review Type')).toHaveValue('Progress Review')
    expect(form.getByLabelText('Review Date')).toHaveValue('2027-01-15')
    expect(form.getByLabelText('Review Time')).toHaveValue('10:30')
    expect(form.getByLabelText('Venue')).toHaveValue('Research Hall 2')
    expect(screen.getByRole('checkbox', { name: 'Dr. Hamza Ali' })).toBeChecked()
    submitReviewForm()

    expect(screen.getByRole('status')).toHaveTextContent('Review scheduled successfully.')
    const savedReviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
    const savedReview = savedReviews.find((review) => review.reviewType === 'Progress Review')
    expect(savedReview).toEqual(
      expect.objectContaining({
        reviewId: expect.stringMatching(/^REV-/),
        studentId: 'student-001',
        reviewType: 'Progress Review',
        scheduledDate: '2027-01-15',
        scheduledTime: '10:30',
        venue: 'Research Hall 2',
        committeeMemberIds: ['user-committee'],
        status: 'Scheduled',
      }),
    )
    expect(screen.getByText(savedReview.reviewId)).toBeInTheDocument()
  })

  it('allows multiple existing committee members to be assigned by user ID', () => {
    localStorage.setItem(
      STORAGE_KEYS.USERS,
      JSON.stringify([
        ...DEMO_DATA.users,
        {
          id: 'user-committee-2',
          name: 'Dr. Nadia Iqbal',
          email: 'nadia.iqbal@parms.demo',
          password: 'Demo123!',
          role: 'Committee Member',
        },
      ]),
    )
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Review' }))
    enterReviewDetails()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Dr. Nadia Iqbal' }))
    submitReviewForm()

    const reviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
    expect(reviews.find((review) => review.reviewType === 'Progress Review').committeeMemberIds)
      .toEqual(['user-committee', 'user-committee-2'])
  })

  it('shows required-field validation and prevents an incomplete schedule', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Review' }))
    submitReviewForm()

    expect(screen.getByText('Select a student.')).toBeInTheDocument()
    expect(screen.getByText('Select a review type.')).toBeInTheDocument()
    expect(screen.getByText('Review date is required.')).toBeInTheDocument()
    expect(screen.getByText('Review time is required.')).toBeInTheDocument()
    expect(screen.getByText('Venue is required.')).toBeInTheDocument()
    expect(screen.getByText('Select at least one committee member.')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))).toHaveLength(2)
  })

  it('rejects invalid students, committee IDs, and duplicate schedules', () => {
    const selectedReview = {
      studentId: 'missing-student',
      reviewType: 'Progress Review',
      scheduledDate: '2027-01-15',
      scheduledTime: '10:30',
      venue: 'Research Hall 2',
      committeeMemberIds: ['missing-user'],
      status: 'Scheduled',
    }
    const errors = validateReview(
      selectedReview,
      [],
      null,
      DEMO_DATA.students,
      DEMO_DATA.users.filter((user) => user.role === 'Committee Member'),
    )
    expect(errors.studentId).toBe('Select an existing student.')
    expect(errors.committeeMemberIds).toBe('Select existing committee members.')
    const invalidDateErrors = validateReview(
      {
        ...selectedReview,
        studentId: 'student-001',
        scheduledDate: '2027-02-29',
        committeeMemberIds: ['user-committee'],
      },
      [],
      null,
      DEMO_DATA.students,
      DEMO_DATA.users.filter((user) => user.role === 'Committee Member'),
    )
    expect(invalidDateErrors.scheduledDate).toBe('Enter a valid review date.')

    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Review' }))
    enterReviewDetails()
    submitReviewForm()

    fireEvent.click(screen.getByRole('button', { name: 'Schedule Review' }))
    enterReviewDetails()
    submitReviewForm()

    expect(screen.getByText(
      'This student already has this review type scheduled on that date.',
    )).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))).toHaveLength(3)
  })

  it('edits an existing legacy review without losing its identifiers or outcome', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /review-002/i })
    fireEvent.click(within(row).getByRole('button', { name: 'Edit review-002' }))

    fireEvent.change(screen.getByLabelText('Review Time'), { target: { value: '14:15' } })
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Senate Room' } })
    fireEvent.change(screen.getByLabelText('Additional Notes'), {
      target: { value: 'Bring the revised thesis.' },
    })
    fireEvent.change(
      within(screen.getByRole('region', { name: 'Edit Review' })).getByLabelText('Status'),
      { target: { value: 'Cancelled' } },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(screen.getByRole('status')).toHaveTextContent('Review schedule updated successfully.')
    const savedReview = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .find((review) => review.id === 'review-002')
    expect(savedReview).toEqual(
      expect.objectContaining({
        id: 'review-002',
        reviewId: 'review-002',
        reviewType: 'Thesis Evaluation',
        outcome: 'Continue with revisions',
        scheduledTime: '14:15',
        venue: 'Senate Room',
        additionalNotes: 'Bring the revised thesis.',
        status: 'Cancelled',
      }),
    )
  })

  it('shows full student, supervisor, and committee information in review details', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /review-001/i })
    fireEvent.click(within(row).getByRole('button', { name: 'View review-001' }))

    const details = screen.getByRole('region', { name: 'Review Details' })
    expect(within(details).getByText('Amina Yusuf')).toBeInTheDocument()
    expect(within(details).getByText('amina.yusuf@student.parms.demo')).toBeInTheDocument()
    expect(within(details).getByText('Dr. Sana Rahman')).toBeInTheDocument()
    expect(within(details).getByText('Dr. Hamza Ali')).toBeInTheDocument()
  })

  it('deletes after confirmation and preserves associated feedback history', () => {
    renderAt()
    const row = screen.getByRole('row', { name: /review-002/i })
    fireEvent.click(within(row).getByRole('button', { name: 'Delete review-002' }))
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Thesis Evaluation')
    fireEvent.click(screen.getByRole('button', { name: 'Delete Review' }))

    expect(screen.queryByText('review-002')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Review schedule deleted successfully.')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))).toEqual([
      expect.objectContaining({
        reviewId: null,
        reviewSnapshot: expect.objectContaining({
          id: 'review-002',
          reviewType: 'Thesis Evaluation',
        }),
      }),
    ])
  })

  it('searches and filters by programme, review type, and status', () => {
    renderAt()
    const table = within(screen.getByRole('table'))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search reviews' }), {
      target: { value: 'Bilal Ahmed' },
    })
    expect(table.getByText('Thesis Evaluation')).toBeInTheDocument()
    expect(table.queryByText('Annual Progress Review')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear review search' }))
    fireEvent.change(screen.getByLabelText('Filter reviews by programme'), {
      target: { value: 'Ph.D. Computer Science' },
    })
    expect(table.getByText('Annual Progress Review')).toBeInTheDocument()
    expect(table.queryByText('Thesis Evaluation')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by review type'), {
      target: { value: 'Annual Progress Review' },
    })
    fireEvent.change(screen.getByLabelText('Filter reviews by status'), {
      target: { value: 'Scheduled' },
    })
    expect(table.getByText('Amina Yusuf')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(table.getByText('Bilal Ahmed')).toBeInTheDocument()
    expect(table.getByText('Amina Yusuf')).toBeInTheDocument()
  })

  it('restores added review schedules after remounting', () => {
    const app = renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Review' }))
    enterReviewDetails()
    submitReviewForm()
    const reviewId = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .find((review) => review.reviewType === 'Progress Review').reviewId
    app.unmount()

    renderAt()

    expect(screen.getByText(reviewId)).toBeInTheDocument()
  })

  it('allows coordinators and blocks Committee Members from scheduling routes', () => {
    const app = renderAt()
    expect(screen.getByRole('heading', { name: 'Review Scheduling' })).toBeInTheDocument()
    app.unmount()

    localStorage.clear()
    setSession('Committee Member')
    renderAt()

    expect(screen.getByRole('heading', { name: 'Welcome back, Dr. Hamza Ali' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Review Scheduling' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Reviews' })).not.toBeInTheDocument()

    localStorage.clear()
    setSession('Academic Coordinator')
    renderAt()
    expect(screen.getByRole('heading', { name: 'Review Scheduling' })).toBeInTheDocument()
  })
})
