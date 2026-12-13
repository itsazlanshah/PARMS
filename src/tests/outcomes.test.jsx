import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { DEMO_DATA } from '../data/demoData.js'
import {
  createOutcome,
  getOutcomeOverview,
  updateOutcome,
  getReviewOutcomeStatus,
} from '../features/outcomes/services/outcomesService.js'
import { deleteReview } from '../features/reviews/services/reviewsService.js'
import {
  FINAL_DECISIONS,
  validateOutcome,
} from '../features/outcomes/validation/outcomeValidation.js'
import { initializeDemoStorage, STORAGE_KEYS } from '../services/storageService.js'
import { USER_ROLES } from '../utils/permissions.js'

const administrator = {
  id: 'user-admin',
  role: USER_ROLES.ADMINISTRATOR,
}

const coordinator = {
  id: 'user-coordinator',
  role: USER_ROLES.COORDINATOR,
}

const committeeMember = {
  id: 'user-committee',
  role: USER_ROLES.COMMITTEE_MEMBER,
}

function setSession(role = USER_ROLES.ADMINISTRATOR) {
  const sessions = {
    [USER_ROLES.ADMINISTRATOR]: {
      ...administrator,
      name: 'Dr. Tariq Mahmood',
      email: 'admin@parms.demo',
    },
    [USER_ROLES.COORDINATOR]: {
      ...coordinator,
      name: 'Ayesha Khan',
      email: 'coordinator@parms.demo',
    },
    [USER_ROLES.COMMITTEE_MEMBER]: {
      ...committeeMember,
      name: 'Dr. Hamza Ali',
      email: 'committee@parms.demo',
    },
  }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessions[role]))
}

function renderAt(path = '/outcomes') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function validOutcome(reviewId = 'review-001', values = {}) {
  return {
    reviewId,
    committeeFeedbackSummary: 'Feedback is pending from one assigned member.',
    finalDecision: 'Approved with Minor Revisions',
    decisionRemarks: 'The research direction is acceptable.',
    requiredActions: 'Submit the revised literature review.',
    decisionDate: '2026-12-13',
    followUpDate: '2027-01-15',
    ...values,
  }
}

function fillOutcomeForm(reviewId = 'review-001') {
  fireEvent.change(screen.getByLabelText('Review ID'), {
    target: { value: reviewId },
  })
  fireEvent.change(screen.getByLabelText('Committee Feedback Summary', { selector: 'textarea' }), {
    target: { value: 'Feedback is pending from one assigned member.' },
  })
  fireEvent.change(screen.getByLabelText('Final Decision'), {
    target: { value: 'Approved with Minor Revisions' },
  })
  fireEvent.change(screen.getByLabelText('Decision Remarks'), {
    target: { value: 'The research direction is acceptable.' },
  })
  fireEvent.change(screen.getByLabelText('Required Actions / Recommendations'), {
    target: { value: 'Submit the revised literature review.' },
  })
  fireEvent.change(screen.getByLabelText('Decision Date'), {
    target: { value: '2026-12-13' },
  })
  fireEvent.change(screen.getByLabelText('Follow-up Date (optional)'), {
    target: { value: '2027-01-15' },
  })
}

beforeEach(() => {
  localStorage.clear()
  setSession()
  initializeDemoStorage()
})

afterEach(() => {
  localStorage.clear()
})

describe('review outcomes', () => {
  it('lists review records with student data, legacy decisions, and feedback completion', () => {
    renderAt()

    expect(screen.getByRole('heading', { name: 'Review Outcomes', level: 2 })).toBeInTheDocument()
    const table = within(screen.getByRole('table'))
    expect(table.getByText('review-001')).toBeInTheDocument()
    expect(table.getByText('Amina Yusuf')).toBeInTheDocument()
    expect(table.getByText('PHD-CS-2025-014')).toBeInTheDocument()
    expect(table.getByText('Ph.D. Computer Science')).toBeInTheDocument()
    expect(table.getByText('Pending (0/1)')).toBeInTheDocument()
    expect(table.getByText('Complete (1/1)')).toBeInTheDocument()
    expect(table.getByText('Continue with revisions')).toBeInTheDocument()

    for (const column of [
      'Review ID',
      'Student Name',
      'Student ID',
      'Programme',
      'Review Type',
      'Review Date',
      'Committee Feedback Status',
      'Final Outcome',
      'Decision Date',
      'Actions',
    ]) {
      expect(screen.getByRole('columnheader', { name: column })).toBeInTheDocument()
    }
  })

  it('records an outcome with a pending-feedback warning and persists it', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Record outcome for review-001' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      /Feedback is pending from one or more assigned committee members\..*You may still record the outcome\./,
    )
    fillOutcomeForm()
    fireEvent.click(within(screen.getByRole('region', { name: 'Record Review Outcome' }))
      .getByRole('button', { name: 'Record Outcome' }))

    expect(screen.getByText('Review outcome recorded successfully.')).toBeInTheDocument()
    const outcomes = JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))
    expect(outcomes).toHaveLength(1)
    expect(outcomes[0]).toMatchObject({
      reviewId: 'review-001',
      committeeFeedbackSummary: 'Feedback is pending from one assigned member.',
      finalDecision: 'Approved with Minor Revisions',
      decisionDate: '2026-12-13',
      followUpDate: '2027-01-15',
    })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .find((review) => review.id === 'review-001').status).toBe('Completed')
  })

  it('shows actual feedback authors and their saved assessments without inventing fields', () => {
    const reviewRow = getOutcomeOverview(administrator)
      .find((row) => row.review.id === 'review-002')
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'View outcome for review-002' }))

    const detail = screen.getByRole('region', { name: 'Review Outcome Details' })
    expect(within(detail).getByRole('heading', { name: 'Dr. Hamza Ali' })).toBeInTheDocument()
    expect(within(detail).getByText('Not recorded in this legacy feedback.')).toBeInTheDocument()
    expect(within(detail).getAllByText('Continue with revisions')).toHaveLength(2)
    expect(reviewRow.feedbackStatus).toBe('Complete')
  })

  it('edits an outcome, updates the review scheduling status, and preserves outcome history', () => {
    const outcome = createOutcome(administrator, validOutcome())
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Edit outcome for review-001' }))
    fireEvent.change(screen.getByLabelText('Final Decision'), {
      target: { value: 'Deferred' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Outcome Changes' }))

    expect(screen.getByText('Review outcome updated successfully.')).toBeInTheDocument()
    const storedOutcome = JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))
      .find((record) => record.id === outcome.id)
    const storedReview = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .find((review) => review.id === 'review-001')
    expect(storedOutcome.finalDecision).toBe('Deferred')
    expect(storedOutcome.history).toHaveLength(1)
    expect(storedOutcome.history[0].finalDecision).toBe('Approved with Minor Revisions')
    expect(storedReview.status).toBe('Scheduled')
  })

  it('requires confirmation to delete, archives the outcome, and restores the previous review status', () => {
    const outcome = createOutcome(administrator, validOutcome())
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Delete outcome for review-001' }))

    const dialog = screen.getByRole('dialog', { name: 'Delete review outcome?' })
    expect(within(dialog).getByText(/will be archived/)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))
      .find((record) => record.id === outcome.id).deletedAt).toBeUndefined()

    fireEvent.click(screen.getByRole('button', { name: 'Delete outcome for review-001' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete Outcome' }))
    expect(screen.getByText('Review outcome deleted and archived successfully.')).toBeInTheDocument()
    const archived = JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))
      .find((record) => record.id === outcome.id)
    expect(archived.deletedAt).toBeTruthy()
    expect(archived.history.at(-1).event).toBe('deleted')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .find((review) => review.id === 'review-001').status).toBe('Scheduled')
  })

  it('prevents multiple active outcomes for one review but permits a new record after archival', () => {
    const first = createOutcome(administrator, validOutcome())
    expect(() => createOutcome(administrator, validOutcome())).toThrow(
      'An active outcome already exists for this review.',
    )

    const storedOutcomes = JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))
    storedOutcomes[0].deletedAt = '2026-12-13T00:00:00.000Z'
    localStorage.setItem(STORAGE_KEYS.OUTCOMES, JSON.stringify(storedOutcomes))
    const second = createOutcome(administrator, validOutcome())

    expect(second.id).not.toBe(first.id)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))).toHaveLength(2)
  })

  it('validates required fields and calendar/follow-up dates', () => {
    const invalidDateErrors = validateOutcome({
      reviewId: 'review-001',
      committeeFeedbackSummary: '',
      finalDecision: '',
      decisionRemarks: '',
      requiredActions: '',
      decisionDate: '2026-02-29',
      followUpDate: '2026-02-30',
    }, DEMO_DATA.reviews)

    expect(invalidDateErrors).toMatchObject({
      committeeFeedbackSummary: 'Enter a committee feedback summary.',
      finalDecision: 'Select a final decision.',
      decisionRemarks: 'Decision remarks are required.',
      requiredActions: 'Required actions or recommendations are required.',
      decisionDate: 'Enter a valid decision date.',
      followUpDate: 'Enter a valid follow-up date.',
    })
    expect(validateOutcome(validOutcome('review-001', {
      decisionDate: '2026-12-13',
      followUpDate: '2026-12-12',
    }), DEMO_DATA.reviews)).toMatchObject({
      followUpDate: 'Follow-up date cannot be before the decision date.',
    })
  })

  it('maps all decisions to the correct scheduling status', () => {
    expect(FINAL_DECISIONS).toEqual([
      'Approved',
      'Approved with Minor Revisions',
      'Major Revisions Required',
      'Deferred',
      'Rejected',
    ])
    for (const decision of FINAL_DECISIONS) {
      expect(getReviewOutcomeStatus(decision)).toBe(
        decision === 'Deferred' ? 'Scheduled' : 'Completed',
      )
    }
  })

  it('filters outcome records by student, programme, decision, and feedback status', () => {
    renderAt()
    const getRows = () => within(screen.getByRole('table'))

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search outcome students' }), {
      target: { value: 'Bilal' },
    })
    expect(getRows().getByText('review-002')).toBeInTheDocument()
    expect(getRows().queryByText('review-001')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear outcome search' }))
    fireEvent.change(screen.getByLabelText('Filter outcomes by feedback status'), {
      target: { value: 'Pending' },
    })
    expect(getRows().getByText('review-001')).toBeInTheDocument()
    expect(getRows().queryByText('review-002')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    fireEvent.change(screen.getByLabelText('Filter outcomes by decision'), {
      target: { value: 'Continue with revisions' },
    })
    expect(getRows().getByText('review-002')).toBeInTheDocument()
    expect(getRows().queryByText('review-001')).not.toBeInTheDocument()
  })

  it('preserves review relationships and feedback records when an outcome is created', () => {
    const originalReviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
    const originalFeedback = JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))

    createOutcome(administrator, validOutcome())

    const savedReviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
    expect(savedReviews.map((review) => ({
      id: review.id,
      studentId: review.studentId,
      committeeMemberIds: review.committeeMemberIds,
      outcome: review.outcome,
    }))).toEqual(originalReviews.map((review) => ({
      id: review.id,
      studentId: review.studentId,
      committeeMemberIds: review.committeeMemberIds,
      outcome: review.outcome,
    })))
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))).toEqual(originalFeedback)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))[0].reviewId).toBe('review-001')
  })

  it('archives an outcome snapshot if its associated review is deleted', () => {
    const outcome = createOutcome(administrator, validOutcome())

    deleteReview('review-001')

    const archived = JSON.parse(localStorage.getItem(STORAGE_KEYS.OUTCOMES))
      .find((record) => record.id === outcome.id)
    expect(archived.reviewId).toBeNull()
    expect(archived.reviewSnapshot).toMatchObject({
      id: 'review-001',
      reviewId: 'review-001',
      reviewType: 'Annual Progress Review',
    })
    expect(archived.deletedAt).toBeTruthy()
    expect(archived.history.at(-1).event).toBe('review-deleted')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS))
      .some((review) => review.id === 'review-001')).toBe(false)
  })

  it.each([USER_ROLES.ADMINISTRATOR, USER_ROLES.COORDINATOR])(
    '%s can access review outcomes',
    (role) => {
      setSession(role)
      renderAt()
      expect(screen.getByRole('heading', { name: 'Review Outcomes', level: 2 })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Review Outcomes' })).toBeInTheDocument()
    },
  )

  it('rejects Committee Member service access to outcomes', () => {
    expect(() => getOutcomeOverview(committeeMember)).toThrow(
      'Only Administrators and Academic Coordinators can manage review outcomes.',
    )
    expect(() => createOutcome(committeeMember, validOutcome())).toThrow(
      'Only Administrators and Academic Coordinators can manage review outcomes.',
    )
  })

  it('updates and reloads outcomes from localStorage', () => {
    const created = createOutcome(coordinator, validOutcome())
    updateOutcome(coordinator, created.id, validOutcome('review-001', {
      finalDecision: 'Approved',
      decisionDate: '2026-12-14',
    }))

    const reloaded = getOutcomeOverview(coordinator)
      .find((row) => row.review.id === 'review-001')
    expect(reloaded.outcome.finalDecision).toBe('Approved')
    expect(reloaded.outcome.history).toHaveLength(1)
    expect(reloaded.review.status).toBe('Completed')
  })
})
