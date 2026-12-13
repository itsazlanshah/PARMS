import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AppRoutes from '../app/providers/AppRoutes.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'
import { calculateReports, getReportSource } from '../features/reports/services/reportsService.js'
import { createCsvContent } from '../features/reports/services/csvExport.js'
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

const source = {
  students: [
    { id: 'student-1', studentId: 'ST-001', fullName: 'Amina Khan', program: 'PhD Computer Science', supervisorId: 'supervisor-1' },
    { id: 'student-2', studentId: 'ST-002', fullName: 'Bilal Ahmed', program: 'MPhil Education', supervisorId: 'supervisor-2' },
    { id: 'student-3', studentId: 'ST-003', fullName: 'Sara Ali', program: 'PhD Computer Science', supervisorId: 'missing-supervisor' },
  ],
  supervisors: [
    { id: 'supervisor-1', fullName: 'Dr. Nadia Shah' },
    { id: 'supervisor-2', fullName: 'Dr. Usman Raza' },
  ],
  reviewRows: [
    {
      review: {
        id: 'review-1',
        reviewId: 'RV-001',
        studentId: 'student-1',
        status: 'Scheduled',
        reviewType: 'Progress Review',
        scheduledDate: '2026-03-10',
        student: {
          id: 'student-1',
          fullName: 'Amina Khan',
          studentId: 'ST-001',
          program: 'PhD Computer Science',
        },
      },
      feedbackRecords: [{ id: 'feedback-1' }],
      submittedFeedbackCount: 1,
      totalAssignedMembers: 2,
      feedbackStatus: 'Pending',
      finalOutcome: '',
      outcome: null,
    },
    {
      review: {
        id: 'review-2',
        reviewId: 'RV-002',
        studentId: 'student-1',
        status: 'Completed',
        reviewType: 'Progress Review',
        scheduledDate: '2026-02-01',
        student: {
          id: 'student-1',
          fullName: 'Amina Khan',
          studentId: 'ST-001',
          program: 'PhD Computer Science',
        },
      },
      feedbackRecords: [{ id: 'feedback-2' }, { id: 'feedback-3' }],
      submittedFeedbackCount: 2,
      totalAssignedMembers: 2,
      feedbackStatus: 'Complete',
      finalOutcome: 'Approved',
      outcome: { decisionDate: '2026-02-05' },
    },
    {
      review: {
        id: 'review-3',
        reviewId: 'RV-003',
        studentId: 'student-2',
        status: 'Cancelled',
        reviewType: 'Final Defence',
        scheduledDate: '2026-01-15',
        student: {
          id: 'student-2',
          fullName: 'Bilal Ahmed',
          studentId: 'ST-002',
          program: 'MPhil Education',
        },
      },
      feedbackRecords: [],
      submittedFeedbackCount: 0,
      totalAssignedMembers: 2,
      feedbackStatus: 'Pending',
      finalOutcome: 'Deferred',
      outcome: null,
    },
  ],
}

function renderAt(path = '/reports') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function setSession(user) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user))
}

beforeEach(() => {
  localStorage.clear()
  setSession(coordinator)
  initializeDemoStorage()
})

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('reports calculations', () => {
  it('calculates review status totals and review type breakdowns', () => {
    const reports = calculateReports(source)

    expect(reports.reviewSummary).toMatchObject({
      total: 3,
      scheduled: 1,
      completed: 1,
      cancelled: 1,
      byType: [
        { label: 'Final Defence', count: 1 },
        { label: 'Progress Review', count: 2 },
      ],
    })
  })

  it('builds student progress with supervisor, latest status, and latest recorded outcome', () => {
    const reports = calculateReports(source)
    const amina = reports.studentProgress.find((student) => student.studentId === 'ST-001')
    const sara = reports.studentProgress.find((student) => student.studentId === 'ST-003')

    expect(amina).toEqual({
      studentName: 'Amina Khan',
      studentId: 'ST-001',
      programme: 'PhD Computer Science',
      supervisor: 'Dr. Nadia Shah',
      totalReviews: 2,
      latestReviewStatus: 'Scheduled',
      latestOutcome: 'Approved',
    })
    expect(sara.supervisor).toBe('Not recorded')
    expect(sara.latestReviewStatus).toBe('Not recorded')
    expect(sara.latestOutcome).toBe('Not recorded')
  })

  it('counts stored feedback and assigned committee-member completion slots', () => {
    const { committeeFeedback } = calculateReports(source)

    expect(committeeFeedback).toMatchObject({
      totalFeedbackSubmissions: 3,
      submittedFeedback: 3,
      pendingFeedback: 3,
    })
    expect(committeeFeedback.byReview[0]).toMatchObject({
      reviewId: 'RV-001',
      feedbackStatus: 'Pending',
      submitted: 1,
      assigned: 2,
    })
  })

  it('breaks down recorded outcomes and includes legacy decision records', () => {
    const { reviewOutcomes } = calculateReports(source)

    expect(reviewOutcomes.totalRecordedOutcomes).toBe(2)
    expect(reviewOutcomes.byDecision).toEqual([
      { label: 'Approved', count: 1 },
      { label: 'Deferred', count: 1 },
    ])
    expect(reviewOutcomes.records[1].decisionDate).toBe('Not recorded')
  })

  it('applies date, programme, review type, status, and outcome filters', () => {
    const reports = calculateReports(source, {
      dateFrom: '2026-02-01',
      dateTo: '2026-03-01',
      programme: 'PhD Computer Science',
      reviewType: 'Progress Review',
      reviewStatus: 'Completed',
      finalOutcome: 'Approved',
    })

    expect(reports.filteredReviews.map(({ review }) => review.reviewId)).toEqual(['RV-002'])
    expect(reports.reviewSummary.total).toBe(1)
    expect(reports.studentProgress).toHaveLength(1)
    expect(reports.reviewOutcomes.totalRecordedOutcomes).toBe(1)
  })

  it('returns empty reports safely when no source datasets exist', () => {
    const reports = calculateReports({})

    expect(reports.reviewSummary.total).toBe(0)
    expect(reports.reviewSummary.byType).toEqual([])
    expect(reports.studentProgress).toEqual([])
    expect(reports.committeeFeedback.pendingFeedback).toBe(0)
    expect(reports.reviewOutcomes.records).toEqual([])
  })

  it('escapes CSV headings and values, including commas and quotes', () => {
    const csv = createCsvContent(
      [
        { key: 'studentName', label: 'Student Name' },
        { key: 'remarks', label: 'Remarks' },
      ],
      [{ studentName: 'Amina, Khan', remarks: 'She said "ready"' }],
    )

    expect(csv).toBe('"Student Name","Remarks"\r\n"Amina, Khan","She said ""ready"""')
  })
})

describe('reports access', () => {
  it.each([administrator, coordinator])('allows $role to open reports and see navigation', (user) => {
    setSession(user)
    renderAt()

    expect(screen.getByRole('heading', { name: 'Reports & Analytics' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Reports' })).toBeInTheDocument()
  })

  it('denies report service access to committee members', () => {
    expect(() => getReportSource(committeeMember)).toThrow(
      'Only Administrators and Academic Coordinators can access reports.',
    )
  })

  it('redirects committee members away from the reports route and hides navigation', () => {
    setSession(committeeMember)
    renderAt('/reports')

    expect(screen.getByRole('heading', { name: 'Welcome back, Dr. Hamza Ali' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Reports & Analytics' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Reports' })).not.toBeInTheDocument()
  })

  it('exports the active filtered report as CSV', async () => {
    const createObjectURL = vi.fn(() => 'blob:reports')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    renderAt()

    fireEvent.change(screen.getByLabelText('Filter reports by review status'), {
      target: { value: 'Completed' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))

    expect(createObjectURL).toHaveBeenCalledOnce()
    const csv = await createObjectURL.mock.calls[0][0].text()
    expect(csv).toContain('"Review Type","Review Count"')
    expect(csv).toContain('"Thesis Evaluation","1"')
    expect(csv).not.toContain('Annual Progress Review')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:reports')
  })

  it('updates the visible report when filters change and clears them', () => {
    renderAt()
    const reportCount = screen.getByText((_, element) =>
      element?.classList.contains('report-filtered-count'),
    )
    const allReportsCount = reportCount.textContent
    fireEvent.change(screen.getByLabelText('Filter reports by review status'), {
      target: { value: 'Completed' },
    })

    expect(reportCount.textContent).not.toBe(allReportsCount)
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(reportCount.textContent).toBe(allReportsCount)
  })
})
