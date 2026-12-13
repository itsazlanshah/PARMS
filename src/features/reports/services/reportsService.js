import { USER_ROLES } from '../../../utils/permissions.js'
import { getOutcomeOverview } from '../../outcomes/services/outcomesService.js'
import { getSupervisors } from '../../supervisors/services/supervisorsService.js'
import { getStudents } from '../../students/services/studentsService.js'

function requireReportAccess(user) {
  if (
    !user ||
    ![USER_ROLES.ADMINISTRATOR, USER_ROLES.COORDINATOR].includes(user.role)
  ) {
    throw new Error('Only Administrators and Academic Coordinators can access reports.')
  }
}

function getStudentName(student) {
  return student?.fullName || student?.name || 'Not recorded'
}

function getStudentId(student) {
  return student?.studentId || student?.registrationNumber || 'Not recorded'
}

function getProgramme(student) {
  return student?.program || student?.programme || 'Not recorded'
}

function isWithinDateRange(date, dateFrom, dateTo) {
  if (dateFrom && (!date || date < dateFrom)) {
    return false
  }
  if (dateTo && (!date || date > dateTo)) {
    return false
  }
  return true
}

function matchesFilters(row, filters) {
  const student = row.review.student
  const programme = getProgramme(student)
  return (
    (!filters.dateFrom && !filters.dateTo) ||
      isWithinDateRange(row.review.scheduledDate, filters.dateFrom, filters.dateTo)
  ) &&
    (!filters.programme || programme === filters.programme) &&
    (!filters.reviewType || row.review.reviewType === filters.reviewType) &&
    (!filters.reviewStatus || row.review.status === filters.reviewStatus) &&
    (!filters.finalOutcome || (row.finalOutcome || 'Not recorded') === filters.finalOutcome)
}

function countBy(rows, getLabel) {
  const counts = new Map()
  rows.forEach((row) => {
    const label = getLabel(row) || 'Not recorded'
    counts.set(label, (counts.get(label) || 0) + 1)
  })
  return [...counts].map(([label, count]) => ({ label, count }))
    .sort((first, second) => first.label.localeCompare(second.label))
}

function sortReviewsLatestFirst(rows) {
  return [...rows].sort(
    (first, second) =>
      (second.review.scheduledDate || '').localeCompare(first.review.scheduledDate || ''),
  )
}

function buildStudentProgress(students, supervisorsById, filteredReviews, filters) {
  const reviewFilteringActive = Boolean(
    filters.dateFrom ||
      filters.dateTo ||
      filters.reviewType ||
      filters.reviewStatus ||
      filters.finalOutcome,
  )

  return students
    .filter((student) => !filters.programme || getProgramme(student) === filters.programme)
    .map((student) => {
      const studentReviews = filteredReviews.filter(
        (row) => row.review.studentId === student.id,
      )
      const latestReview = sortReviewsLatestFirst(studentReviews)[0] || null
      const latestOutcome = studentReviews
        .filter((row) => row.finalOutcome)
        .sort(
          (first, second) =>
            (second.outcome?.decisionDate || second.review.scheduledDate || '')
              .localeCompare(first.outcome?.decisionDate || first.review.scheduledDate || ''),
        )[0] || null
      const supervisor = supervisorsById.get(student.supervisorId)

      return {
        studentName: getStudentName(student),
        studentId: getStudentId(student),
        programme: getProgramme(student),
        supervisor: supervisor?.fullName || supervisor?.name || 'Not recorded',
        totalReviews: studentReviews.length,
        latestReviewStatus: latestReview?.review.status || 'Not recorded',
        latestOutcome: latestOutcome?.finalOutcome || 'Not recorded',
      }
    })
    .filter((student) => !reviewFilteringActive || student.totalReviews > 0)
    .sort((first, second) => first.studentName.localeCompare(second.studentName))
}

function buildFeedbackReport(filteredReviews) {
  const totalFeedbackSubmissions = filteredReviews.reduce(
    (total, row) => total + row.feedbackRecords.length,
    0,
  )
  const submittedFeedback = filteredReviews.reduce(
    (total, row) => total + row.submittedFeedbackCount,
    0,
  )
  const pendingFeedback = filteredReviews.reduce(
    (total, row) => total + Math.max(0, row.totalAssignedMembers - row.submittedFeedbackCount),
    0,
  )

  return {
    totalFeedbackSubmissions,
    pendingFeedback,
    submittedFeedback,
    byReview: filteredReviews.map((row) => ({
      reviewId: row.review.reviewId,
      studentName: getStudentName(row.review.student),
      studentId: getStudentId(row.review.student),
      programme: getProgramme(row.review.student),
      reviewType: row.review.reviewType || 'Not recorded',
      feedbackStatus: row.feedbackStatus,
      submitted: row.submittedFeedbackCount,
      assigned: row.totalAssignedMembers,
    })),
  }
}

function buildOutcomeReport(filteredReviews) {
  const records = filteredReviews
    .filter((row) => Boolean(row.finalOutcome))
    .map((row) => ({
      reviewId: row.review.reviewId,
      studentName: getStudentName(row.review.student),
      studentId: getStudentId(row.review.student),
      programme: getProgramme(row.review.student),
      reviewType: row.review.reviewType || 'Not recorded',
      reviewStatus: row.review.status || 'Not recorded',
      finalDecision: row.finalOutcome,
      decisionDate: row.outcome?.decisionDate || 'Not recorded',
    }))

  return {
    totalRecordedOutcomes: records.length,
    byDecision: countBy(records, (record) => record.finalDecision),
    records,
  }
}

export function calculateReports(source, filters = {}) {
  const students = Array.isArray(source.students) ? source.students : []
  const supervisors = Array.isArray(source.supervisors) ? source.supervisors : []
  const reviewRows = Array.isArray(source.reviewRows) ? source.reviewRows : []
  const normalizedFilters = {
    dateFrom: filters.dateFrom || '',
    dateTo: filters.dateTo || '',
    programme: filters.programme || '',
    reviewType: filters.reviewType || '',
    reviewStatus: filters.reviewStatus || '',
    finalOutcome: filters.finalOutcome || '',
  }
  const filteredReviews = reviewRows.filter((row) => matchesFilters(row, normalizedFilters))
  const supervisorsById = new Map(supervisors.map((supervisor) => [supervisor.id, supervisor]))
  const reviewSummary = {
    total: filteredReviews.length,
    scheduled: filteredReviews.filter((row) => row.review.status === 'Scheduled').length,
    completed: filteredReviews.filter((row) => row.review.status === 'Completed').length,
    cancelled: filteredReviews.filter((row) => row.review.status === 'Cancelled').length,
    byType: countBy(filteredReviews, (row) => row.review.reviewType),
  }

  return {
    filteredReviews,
    reviewSummary,
    studentProgress: buildStudentProgress(
      students,
      supervisorsById,
      filteredReviews,
      normalizedFilters,
    ),
    committeeFeedback: buildFeedbackReport(filteredReviews),
    reviewOutcomes: buildOutcomeReport(filteredReviews),
  }
}

export function getReportSource(user) {
  requireReportAccess(user)
  return {
    students: getStudents(),
    supervisors: getSupervisors(),
    reviewRows: getOutcomeOverview(user),
  }
}
