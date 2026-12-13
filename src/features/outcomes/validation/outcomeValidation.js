export const FINAL_DECISIONS = [
  'Approved',
  'Approved with Minor Revisions',
  'Major Revisions Required',
  'Deferred',
  'Rejected',
]

const datePattern = /^\d{4}-\d{2}-\d{2}$/

export function isValidOutcomeDate(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) {
    return false
  }

  const [year, month, day] = value.split('-').map(Number)
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ]

  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]
}

export function validateOutcome(outcome, reviews, existingOutcomes = [], editingId = null) {
  const data = outcome && typeof outcome === 'object' && !Array.isArray(outcome)
    ? outcome
    : {}
  const existingReviews = Array.isArray(reviews) ? reviews : []
  const currentOutcomes = Array.isArray(existingOutcomes) ? existingOutcomes : []
  const errors = {}
  const committeeFeedbackSummary =
    typeof data.committeeFeedbackSummary === 'string'
      ? data.committeeFeedbackSummary
      : ''
  const decisionRemarks = typeof data.decisionRemarks === 'string'
    ? data.decisionRemarks
    : ''
  const requiredActions = typeof data.requiredActions === 'string'
    ? data.requiredActions
    : ''
  const review = existingReviews.find(
    (record) => record.id === data.reviewId || record.reviewId === data.reviewId,
  )

  if (!data.reviewId) {
    errors.reviewId = 'Select a review.'
  } else if (!review) {
    errors.reviewId = 'Select an existing review.'
  }

  if (!committeeFeedbackSummary.trim()) {
    errors.committeeFeedbackSummary = 'Enter a committee feedback summary.'
  }

  if (!data.finalDecision) {
    errors.finalDecision = 'Select a final decision.'
  } else if (!FINAL_DECISIONS.includes(data.finalDecision)) {
    errors.finalDecision = 'Select a valid final decision.'
  }

  if (!decisionRemarks.trim()) {
    errors.decisionRemarks = 'Decision remarks are required.'
  }

  if (!requiredActions.trim()) {
    errors.requiredActions = 'Required actions or recommendations are required.'
  }

  if (!data.decisionDate) {
    errors.decisionDate = 'Decision date is required.'
  } else if (!isValidOutcomeDate(data.decisionDate)) {
    errors.decisionDate = 'Enter a valid decision date.'
  }

  if (data.followUpDate && !isValidOutcomeDate(data.followUpDate)) {
    errors.followUpDate = 'Enter a valid follow-up date.'
  } else if (
    data.followUpDate &&
    isValidOutcomeDate(data.decisionDate) &&
    data.followUpDate < data.decisionDate
  ) {
    errors.followUpDate = 'Follow-up date cannot be before the decision date.'
  }

  const hasDuplicate = currentOutcomes.some(
    (record) =>
      record.id !== editingId &&
      !record.deletedAt &&
      review &&
      record.reviewId === review.id,
  )
  if (hasDuplicate) {
    errors.reviewId = 'An active outcome already exists for this review.'
  }

  return errors
}
