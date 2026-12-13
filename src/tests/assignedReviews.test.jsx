import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { DEMO_DATA } from '../data/demoData.js'
import {
  getAssignedReviewDetails,
  getAssignedReviews,
} from '../features/assigned-reviews/services/assignedReviewsService.js'
import { STORAGE_KEYS } from '../services/storageService.js'

const otherCommitteeMember = {
  id: 'user-committee-other',
  name: 'Dr. Nadia Iqbal',
  email: 'nadia.iqbal@parms.demo',
  password: 'Demo123!',
  role: 'Committee Member',
}

function setSession(role = 'Committee Member') {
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

function renderAt(path = '/assigned-reviews') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function addOtherAssignments() {
  localStorage.setItem(
    STORAGE_KEYS.USERS,
    JSON.stringify([...DEMO_DATA.users, otherCommitteeMember]),
  )
  localStorage.setItem(
    STORAGE_KEYS.REVIEWS,
    JSON.stringify([
      ...DEMO_DATA.reviews,
      {
        id: 'review-other-member',
        studentId: 'student-001',
        reviewType: 'Research Proposal',
        scheduledDate: '2027-01-20',
        scheduledTime: '11:00',
        venue: 'Room 12',
        committeeMemberIds: [otherCommitteeMember.id],
        status: 'Scheduled',
      },
      {
        id: 'review-shared',
        studentId: 'student-001',
        reviewType: 'Synopsis',
        scheduledDate: '2027-01-21',
        scheduledTime: '12:00',
        venue: 'Room 14',
        committeeMemberIds: ['user-committee', otherCommitteeMember.id],
        additionalNotes: 'Review the revised research outline.',
        status: 'Scheduled',
      },
      {
        id: 'review-unassigned',
        studentId: 'student-002',
        reviewType: 'Final Defence',
        scheduledDate: '2027-01-22',
        committeeMemberIds: [],
        status: 'Scheduled',
      },
    ]),
  )
}

beforeEach(() => {
  localStorage.clear()
  setSession()
})

afterEach(() => {
  localStorage.clear()
})

describe('committee assigned reviews', () => {
  it('shows only reviews assigned to the signed-in Committee Member', () => {
    addOtherAssignments()
    renderAt()

    expect(screen.getByRole('heading', { name: 'My Assigned Reviews', level: 2 })).toBeInTheDocument()
    const table = within(screen.getByRole('table'))
    expect(table.getByText('review-001')).toBeInTheDocument()
    expect(table.getByText('review-002')).toBeInTheDocument()
    expect(table.getByText('review-shared')).toBeInTheDocument()
    expect(table.queryByText('review-other-member')).not.toBeInTheDocument()
    expect(table.queryByText('review-unassigned')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Schedule Review' })).not.toBeInTheDocument()
  })

  it('prevents direct data access to another member’s or unassigned reviews', () => {
    addOtherAssignments()
    const committeeUser = {
      id: 'user-committee',
      role: 'Committee Member',
    }

    expect(getAssignedReviewDetails(committeeUser, 'review-other-member')).toBeNull()
    expect(getAssignedReviewDetails(committeeUser, 'review-unassigned')).toBeNull()
    expect(
      getAssignedReviewDetails(
        { id: otherCommitteeMember.id, role: 'Committee Member' },
        'review-other-member',
      ),
    ).toMatchObject({ id: 'review-other-member' })
    expect(() => getAssignedReviews({ id: 'user-admin', role: 'Administrator' }))
      .toThrow('Only a signed-in Committee Member can access assigned reviews.')
  })

  it('shows assigned review details and only the other assigned committee members', () => {
    addOtherAssignments()
    renderAt()

    const row = screen.getByRole('row', { name: /review-shared/i })
    fireEvent.click(within(row).getByRole('button', { name: 'View review-shared' }))
    const details = screen.getByRole('region', { name: 'Review Details' })

    expect(within(details).getByText('Amina Yusuf')).toBeInTheDocument()
    expect(within(details).getByText('Ph.D. Computer Science')).toBeInTheDocument()
    expect(within(details).getAllByText('Computer Science')).toHaveLength(2)
    expect(within(details).getByText('Dr. Sana Rahman')).toBeInTheDocument()
    expect(within(details).getByText('Synopsis')).toBeInTheDocument()
    expect(within(details).getByText('2027-01-21')).toBeInTheDocument()
    expect(within(details).getByText('12:00')).toBeInTheDocument()
    expect(within(details).getByText('Room 14')).toBeInTheDocument()
    expect(within(details).getByText('Dr. Nadia Iqbal')).toBeInTheDocument()
    expect(within(details).getByText('Review the revised research outline.')).toBeInTheDocument()
    expect(within(details).queryByText('Dr. Hamza Ali')).not.toBeInTheDocument()
  })

  it('searches by student name or ID and filters type, status, and scheduled date', () => {
    renderAt()
    const getTable = () => within(screen.getByRole('table'))

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search assigned students' }), {
      target: { value: 'PHD-CS-2025-014' },
    })
    expect(getTable().getByText('review-001')).toBeInTheDocument()
    expect(getTable().queryByText('review-002')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear assigned review search' }))
    fireEvent.change(screen.getByLabelText('Filter assigned reviews by type'), {
      target: { value: 'Thesis Evaluation' },
    })
    expect(getTable().getByText('review-002')).toBeInTheDocument()
    expect(getTable().queryByText('review-001')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter assigned reviews by status'), {
      target: { value: 'Scheduled' },
    })
    expect(screen.getByRole('status')).toHaveTextContent('No assigned reviews found')

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    fireEvent.change(screen.getByLabelText('Filter assigned reviews by date'), {
      target: { value: '2026-12-18' },
    })
    expect(getTable().getByText('review-001')).toBeInTheDocument()
    expect(getTable().queryByText('review-002')).not.toBeInTheDocument()
  })

  it('refreshes assigned schedules when localStorage review assignments change', () => {
    renderAt()
    expect(screen.getByText('2 assigned')).toBeInTheDocument()

    const reviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .map((review) => (
        review.id === 'review-001'
          ? { ...review, committeeMemberIds: [] }
          : review
      ))
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews))
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', {
        key: STORAGE_KEYS.REVIEWS,
        newValue: JSON.stringify(reviews),
      }))
    })

    expect(screen.getByText('1 assigned')).toBeInTheDocument()
    expect(within(screen.getByRole('table')).queryByText('review-001')).not.toBeInTheDocument()
  })

  it('shows assigned counts and upcoming reviews on the Committee Member dashboard', () => {
    const today = new Date()
    today.setDate(today.getDate() + 5)
    const upcomingDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')
    localStorage.setItem(
      STORAGE_KEYS.REVIEWS,
      JSON.stringify([
        {
          ...DEMO_DATA.reviews[0],
          scheduledDate: upcomingDate,
          scheduledTime: '09:30',
        },
        {
          ...DEMO_DATA.reviews[1],
          scheduledDate: upcomingDate,
        },
      ]),
    )
    renderAt('/dashboard')

    const statistics = screen.getByRole('region', { name: 'My review statistics' })
    expect(within(statistics).getByText('2')).toBeInTheDocument()
    expect(within(statistics).getByText('1')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Upcoming Assigned Reviews' })).toBeInTheDocument()
    expect(screen.getByText(/Amina Yusuf/)).toBeInTheDocument()
    const assignedReviewLinks = screen.getAllByRole('link', { name: 'My Assigned Reviews' })
    expect(assignedReviewLinks).toHaveLength(2)
    expect(assignedReviewLinks[0]).toHaveAttribute(
      'href',
      '/assigned-reviews',
    )
  })

  it.each(['Administrator', 'Academic Coordinator'])(
    '%s retains access to administrative review scheduling',
    (role) => {
      setSession(role)
      renderAt('/reviews')
      expect(screen.getByRole('heading', { name: 'Review Scheduling' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Reviews' })).toBeInTheDocument()
    },
  )

  it('preserves existing review IDs and committee member references when read', () => {
    renderAt()

    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))).toEqual(DEMO_DATA.reviews)
    expect(getAssignedReviews({
      id: 'user-committee',
      role: 'Committee Member',
    }).map((review) => review.id)).toEqual(['review-001', 'review-002'])
  })
})
