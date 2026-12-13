import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { DEMO_DATA } from '../data/demoData.js'
import {
  getAdministrativeFeedback,
  getCommitteeFeedbackForReview,
  getCommitteeFeedbackOverview,
  saveCommitteeFeedback,
} from '../features/feedback/services/feedbackService.js'
import { validateFeedback } from '../features/feedback/validation/feedbackValidation.js'
import { initializeDemoStorage, STORAGE_KEYS } from '../services/storageService.js'
import { USER_ROLES } from '../utils/permissions.js'

const committeeUser = {
  id: 'user-committee',
  name: 'Dr. Hamza Ali',
  role: USER_ROLES.COMMITTEE_MEMBER,
}

const otherCommitteeUser = {
  id: 'user-committee-other',
  name: 'Dr. Nadia Iqbal',
  email: 'nadia.iqbal@parms.demo',
  password: 'Demo123!',
  role: USER_ROLES.COMMITTEE_MEMBER,
}

function setSession(role = USER_ROLES.COMMITTEE_MEMBER) {
  const sessionByRole = {
    [USER_ROLES.ADMINISTRATOR]: {
      id: 'user-admin',
      name: 'Dr. Tariq Mahmood',
      email: 'admin@parms.demo',
      role,
    },
    [USER_ROLES.COORDINATOR]: {
      id: 'user-coordinator',
      name: 'Ayesha Khan',
      email: 'coordinator@parms.demo',
      role,
    },
    [USER_ROLES.COMMITTEE_MEMBER]: {
      ...committeeUser,
      email: 'committee@parms.demo',
    },
  }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionByRole[role]))
}

function renderAt(path = '/feedback') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function fillFeedbackForm() {
  fireEvent.change(screen.getByLabelText('Overall Assessment'), {
    target: { value: 'Good' },
  })
  fireEvent.change(screen.getByLabelText('Strengths / Positive Observations'), {
    target: { value: 'Clear research progress.' },
  })
  fireEvent.change(screen.getByLabelText('Areas Requiring Improvement'), {
    target: { value: 'Expand the related work section.' },
  })
  fireEvent.change(screen.getByLabelText('Recommendations'), {
    target: { value: 'Provide an updated literature review.' },
  })
  fireEvent.change(screen.getByLabelText('Final Recommendation'), {
    target: { value: 'Continue with Improvements' },
  })
}

function addOtherMemberReview() {
  localStorage.setItem(
    STORAGE_KEYS.USERS,
    JSON.stringify([...DEMO_DATA.users, otherCommitteeUser]),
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
        committeeMemberIds: [otherCommitteeUser.id],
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
      {
        id: 'review-shared',
        studentId: 'student-001',
        reviewType: 'Synopsis',
        scheduledDate: '2027-01-21',
        committeeMemberIds: [committeeUser.id, otherCommitteeUser.id],
        status: 'Scheduled',
      },
    ]),
  )
  localStorage.setItem(
    STORAGE_KEYS.FEEDBACK,
    JSON.stringify([
      ...DEMO_DATA.feedback,
      {
        id: 'feedback-other-member',
        reviewId: 'review-shared',
        committeeMemberId: otherCommitteeUser.id,
        comments: 'Confidential feedback from another committee member.',
        recommendation: 'Recommended to Continue',
        submittedAt: '2027-01-21',
      },
    ]),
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

describe('committee feedback', () => {
  it('shows Pending and Submitted feedback states for assigned reviews', () => {
    renderAt()

    const table = within(screen.getByRole('table'))
    expect(table.getByText('review-001')).toBeInTheDocument()
    expect(table.getByText('review-002')).toBeInTheDocument()
    expect(table.getAllByText('Pending')).toHaveLength(1)
    expect(table.getAllByText('Submitted')).toHaveLength(1)
    expect(table.queryByText('Confidential feedback from another committee member.')).toBeNull()
  })

  it('submits feedback linked to the assigned review and signed-in committee member', () => {
    renderAt('/assigned-reviews')
    fireEvent.click(screen.getByRole('link', { name: 'Submit feedback for review review-001' }))

    expect(screen.getByRole('heading', { name: 'Submit Feedback' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Submit Feedback' }))
      .getByText('Amina Yusuf')).toBeInTheDocument()
    fillFeedbackForm()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Feedback' }))

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))
      .find((record) => record.reviewId === 'review-001')
    expect(saved).toMatchObject({
      committeeMemberId: committeeUser.id,
      overallAssessment: 'Good',
      finalRecommendation: 'Continue with Improvements',
      recommendations: 'Provide an updated literature review.',
    })
    expect(saved.id).toMatch(/^feedback-/)
    expect(saved.submittedAt).toBeTruthy()
    expect(saved.lastUpdatedAt).toBe(saved.submittedAt)
    expect(screen.getByRole('heading', { name: 'Submitted Feedback' })).toBeInTheDocument()
  })

  it('restores submitted feedback after remounting from localStorage', () => {
    const app = renderAt('/feedback?reviewId=review-001')
    fillFeedbackForm()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Feedback' }))
    app.unmount()

    renderAt('/feedback?reviewId=review-001')

    expect(screen.getByRole('heading', { name: 'Submitted Feedback' })).toBeInTheDocument()
    expect(screen.getByText('Clear research progress.')).toBeInTheDocument()
    expect(screen.getByText('Continue with Improvements')).toBeInTheDocument()
  })

  it('allows a committee member to edit their own submitted feedback without duplicating it', () => {
    renderAt('/feedback?reviewId=review-002&edit=1')
    expect(screen.getByRole('heading', { name: 'Edit Feedback' })).toBeInTheDocument()
    fillFeedbackForm()
    fireEvent.click(screen.getByRole('button', { name: 'Save Feedback Changes' }))

    const savedRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))
      .filter((record) => record.reviewId === 'review-002' && record.committeeMemberId === committeeUser.id)
    expect(savedRecords).toHaveLength(1)
    expect(savedRecords[0].overallAssessment).toBe('Good')
    expect(savedRecords[0].submittedAt).toBe('2026-11-20')
    expect(savedRecords[0].lastUpdatedAt).not.toBe('2026-11-20')
  })

  it('validates required feedback fields with understandable errors', () => {
    renderAt('/feedback?reviewId=review-001')
    fireEvent.click(screen.getByRole('button', { name: 'Submit Feedback' }))

    expect(screen.getByText('Select an overall assessment.')).toBeInTheDocument()
    expect(screen.getByText('Strengths and positive observations are required.')).toBeInTheDocument()
    expect(screen.getByText('Areas requiring improvement are required.')).toBeInTheDocument()
    expect(screen.getByText('Recommendations are required.')).toBeInTheDocument()
    expect(screen.getByText('Select a final recommendation.')).toBeInTheDocument()
  })

  it('rejects duplicate feedback records for the same review and committee member', () => {
    const records = JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))
    localStorage.setItem(
      STORAGE_KEYS.FEEDBACK,
      JSON.stringify([...records, { ...records[0], id: 'feedback-duplicate' }]),
    )

    expect(() => saveCommitteeFeedback(committeeUser, 'review-002', {
      overallAssessment: 'Good',
      strengths: 'Progress',
      areasRequiringImprovement: 'Methods',
      recommendations: 'Revise methods',
      finalRecommendation: 'Recommended to Continue',
    })).toThrow('Duplicate feedback records exist')
  })

  it('prevents reading or submitting feedback for another member or an unassigned review', () => {
    addOtherMemberReview()

    expect(() => getCommitteeFeedbackForReview(committeeUser, 'review-other-member'))
      .toThrow('Feedback is available only for reviews assigned to your account.')
    expect(() => saveCommitteeFeedback(committeeUser, 'review-unassigned', {}))
      .toThrow('Feedback can be submitted only for reviews assigned to your account.')
    expect(getCommitteeFeedbackForReview(committeeUser, 'review-shared')).toBeNull()
    expect(getCommitteeFeedbackForReview(committeeUser, 'review-002'))
      .toMatchObject({ committeeMemberId: committeeUser.id })
  })

  it('shows own feedback and hides another member’s feedback on assigned-review details', () => {
    addOtherMemberReview()
    renderAt('/assigned-reviews')
    fireEvent.click(screen.getByRole('button', { name: 'View review-shared' }))

    const details = screen.getByRole('region', { name: 'Review Details' })
    expect(within(details).getByText('Pending')).toBeInTheDocument()
    expect(within(details).queryByText('Confidential feedback from another committee member.'))
      .toBeNull()

    fireEvent.click(within(details).getByRole('button', { name: 'Close details' }))
    fireEvent.click(screen.getByRole('button', { name: 'View review-002' }))
    const ownFeedbackDetails = screen.getByRole('region', { name: 'Review Details' })
    expect(within(ownFeedbackDetails).getByText('Submitted')).toBeInTheDocument()
    expect(within(ownFeedbackDetails).getByRole('link', { name: 'Edit My Feedback' }))
      .toHaveAttribute('href', '/feedback?reviewId=review-002&edit=1')
    expect(within(ownFeedbackDetails).getByText(
      'The research is progressing well. Address the methodology comments.',
    )).toBeInTheDocument()
  })

  it.each([USER_ROLES.ADMINISTRATOR, USER_ROLES.COORDINATOR])(
    '%s can view feedback but cannot submit or edit it',
    (role) => {
      setSession(role)
      renderAt()

      expect(screen.getByRole('heading', { name: 'Committee Feedback' })).toBeInTheDocument()
      expect(screen.getByRole('table')).toBeInTheDocument()
      expect(screen.getByRole('button', {
        name: 'View feedback for review-002 by Dr. Hamza Ali',
      })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /submit feedback/i })).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', {
        name: 'View feedback for review-002 by Dr. Hamza Ali',
      }))
      expect(screen.getByRole('region', { name: 'Submitted Feedback' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Edit My Feedback' })).not.toBeInTheDocument()
      expect(() => getCommitteeFeedbackOverview({
        id: 'user-admin',
        role: USER_ROLES.ADMINISTRATOR,
      })).toThrow('Only a signed-in Committee Member can manage committee feedback.')
    },
  )

  it('rejects administrative feedback access for Committee Members', () => {
    expect(() => getAdministrativeFeedback(committeeUser))
      .toThrow('Only Administrators and Academic Coordinators can view all feedback.')
  })

  it('preserves legacy feedback and resolves its review and committee member relationships', () => {
    const results = getAdministrativeFeedback({
      id: 'user-admin',
      role: USER_ROLES.ADMINISTRATOR,
    })

    expect(results).toHaveLength(DEMO_DATA.feedback.length)
    expect(results[0]).toMatchObject({
      id: 'feedback-001',
      displayReviewId: 'review-002',
      committeeMemberName: 'Dr. Hamza Ali',
      studentName: 'Bilal Ahmed',
      status: 'Submitted',
      recommendations: DEMO_DATA.feedback[0].comments,
      finalRecommendation: DEMO_DATA.feedback[0].recommendation,
    })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACK))).toEqual(DEMO_DATA.feedback)
  })

  it('reports invalid feedback selections and missing text fields', () => {
    const errors = validateFeedback({
      overallAssessment: 'Invalid',
      strengths: '',
      areasRequiringImprovement: '',
      recommendations: '',
      finalRecommendation: 'Invalid',
    })

    expect(errors).toMatchObject({
      overallAssessment: 'Select a valid overall assessment.',
      strengths: 'Strengths and positive observations are required.',
      areasRequiringImprovement: 'Areas requiring improvement are required.',
      recommendations: 'Recommendations are required.',
      finalRecommendation: 'Select a valid final recommendation.',
    })
  })
})
