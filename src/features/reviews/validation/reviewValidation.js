export const REVIEW_TYPES = [
  'Progress Review',
  'Research Proposal',
  'Synopsis',
  'Final Defence',
]

export const REVIEW_STATUSES = ['Scheduled', 'Completed', 'Cancelled']

const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/

function isValidDate(value) {
  if (!datePattern.test(value)) {
    return false
  }

  const [year, month, day] = value.split('-').map(Number)
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]
}

export function validateReview(
  review,
  existingReviews,
  editingId = null,
  students = [],
  committeeMembers = [],
) {
  const errors = {}
  const existingReview = existingReviews.find((record) => record.id === editingId)
  const selectedCommitteeIds = Array.isArray(review.committeeMemberIds)
    ? review.committeeMemberIds
    : []

  if (!review.studentId) {
    errors.studentId = 'Select a student.'
  } else if (!students.some((student) => student.id === review.studentId)) {
    errors.studentId = 'Select an existing student.'
  }

  if (!review.reviewType) {
    errors.reviewType = 'Select a review type.'
  } else if (
    !REVIEW_TYPES.includes(review.reviewType) &&
    existingReview?.reviewType !== review.reviewType
  ) {
    errors.reviewType = 'Select a valid review type.'
  }

  if (!review.scheduledDate) {
    errors.scheduledDate = 'Review date is required.'
  } else if (!isValidDate(review.scheduledDate)) {
    errors.scheduledDate = 'Enter a valid review date.'
  }

  if (!review.scheduledTime) {
    errors.scheduledTime = 'Review time is required.'
  } else if (!timePattern.test(review.scheduledTime)) {
    errors.scheduledTime = 'Enter a valid review time.'
  }

  if (!review.venue?.trim()) {
    errors.venue = 'Venue is required.'
  }

  if (!selectedCommitteeIds.length) {
    errors.committeeMemberIds = 'Select at least one committee member.'
  } else if (
    new Set(selectedCommitteeIds).size !== selectedCommitteeIds.length ||
    selectedCommitteeIds.some(
      (id) => !committeeMembers.some((member) => member.id === id),
    )
  ) {
    errors.committeeMemberIds = 'Select existing committee members.'
  }

  if (!REVIEW_STATUSES.includes(review.status) && existingReview?.status !== review.status) {
    errors.status = 'Select a valid review status.'
  }

  const duplicateReview = existingReviews.some(
    (existing) =>
      existing.id !== editingId &&
      existing.studentId === review.studentId &&
      existing.reviewType.toLocaleLowerCase() === review.reviewType?.toLocaleLowerCase() &&
      existing.scheduledDate === review.scheduledDate,
  )

  if (duplicateReview) {
    errors.scheduledDate = 'This student already has this review type scheduled on that date.'
  }

  return errors
}
