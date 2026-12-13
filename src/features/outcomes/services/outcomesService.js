import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'
import { USER_ROLES } from '../../../utils/permissions.js'
import { getAdministrativeFeedback } from '../../feedback/services/feedbackService.js'
import {
  getCommitteeMembers,
  getReviews,
  updateReviewStatus,
} from '../../reviews/services/reviewsService.js'
import { getStudents } from '../../students/services/studentsService.js'
import { FINAL_DECISIONS, validateOutcome } from '../validation/outcomeValidation.js'

function isOutcomeRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    !Array.isArray(record) &&
    typeof record.id === 'string' &&
    (typeof record.reviewId === 'string' ||
      (record.reviewId === null && typeof record.deletedAt === 'string')) &&
    FINAL_DECISIONS.includes(record.finalDecision) &&
    (record.history === undefined || Array.isArray(record.history))
  )
}

function requireOutcomeManager(user) {
  if (
    !user ||
    ![USER_ROLES.ADMINISTRATOR, USER_ROLES.COORDINATOR].includes(user.role)
  ) {
    throw new Error('Only Administrators and Academic Coordinators can manage review outcomes.')
  }
}

function readOutcomeRecords() {
  const result = readStoredData(STORAGE_KEYS.OUTCOMES)

  if (result.status === 'missing') {
    return []
  }

  if (result.status === 'valid' && Array.isArray(result.value)) {
    if (result.value.some((record) => !isOutcomeRecord(record))) {
      throw new Error('Outcome data contains invalid records. Existing data was not changed.')
    }
    return result.value
  }

  if (result.status === 'valid') {
    console.error('Stored outcome data must be an array.')
  }
  throw new Error('Outcome data could not be read safely. Existing data was not changed.')
}

function createOutcomeId(records) {
  const ids = new Set(records.map((record) => record.id))
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const token = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    const id = `outcome-${token}`
    if (!ids.has(id)) {
      return id
    }
  }
  throw new Error('A unique outcome ID could not be generated. Please try again.')
}

function getTimestamp() {
  return new Date().toISOString()
}

function getReviewOutcomeStatus(decision) {
  if (!FINAL_DECISIONS.includes(decision)) {
    throw new Error('The saved final decision is invalid and its review status cannot be updated.')
  }
  return decision === 'Deferred' ? 'Scheduled' : 'Completed'
}

function findReview(reviews, reviewId) {
  return reviews.find((review) => review.id === reviewId || review.reviewId === reviewId)
}

function getOutcomeSnapshot(outcome) {
  return {
    finalDecision: outcome.finalDecision,
    decisionRemarks: outcome.decisionRemarks,
    requiredActions: outcome.requiredActions,
    committeeFeedbackSummary: outcome.committeeFeedbackSummary,
    decisionDate: outcome.decisionDate,
    followUpDate: outcome.followUpDate || '',
    updatedAt: outcome.updatedAt || outcome.createdAt || '',
  }
}

function persistOutcomeAndReviewStatus(records, previousRecords, review, status) {
  writeStoredValue(STORAGE_KEYS.OUTCOMES, records)

  try {
    updateReviewStatus(review.id, status)
  } catch (error) {
    try {
      writeStoredValue(STORAGE_KEYS.OUTCOMES, previousRecords)
    } catch (rollbackError) {
      throw new Error(
        `Review status update failed: ${error.message}. Outcome rollback also failed: ${rollbackError.message}`,
        { cause: rollbackError },
      )
    }
    throw error
  }
}

function getFeedbackProgress(review, feedbackRecords, membersById) {
  const assignedMemberIds = [...new Set(review.committeeMemberIds)]
  const submittedMemberIds = new Set(
    feedbackRecords
      .filter((record) => assignedMemberIds.includes(record.committeeMemberId))
      .map((record) => record.committeeMemberId),
  )
  const assignedMembers = assignedMemberIds.map(
    (id) => membersById.get(id) || { id, name: `Unknown member (${id})` },
  )
  const feedbackStatus = assignedMemberIds.length === 0
    ? 'No committee assigned'
    : submittedMemberIds.size === assignedMemberIds.length
      ? 'Complete'
      : 'Pending'

  return {
    allFeedbackSubmitted:
      assignedMemberIds.length > 0 && submittedMemberIds.size === assignedMemberIds.length,
    assignedMembers,
    feedbackStatus,
    submittedFeedbackCount: submittedMemberIds.size,
    totalAssignedMembers: assignedMemberIds.length,
  }
}

export function getOutcomeOverview(user) {
  requireOutcomeManager(user)
  const outcomeRecords = readOutcomeRecords()
  const reviews = getReviews()
  const studentsById = new Map(getStudents().map((student) => [student.id, student]))
  const membersById = new Map(getCommitteeMembers().map((member) => [member.id, member]))
  const feedbackRecords = getAdministrativeFeedback(user)
  const activeOutcomes = outcomeRecords.filter((record) => !record.deletedAt)
  const activeReviewIds = new Set()

  for (const outcome of activeOutcomes) {
    if (activeReviewIds.has(outcome.reviewId)) {
      throw new Error('Multiple active outcomes exist for the same review.')
    }
    activeReviewIds.add(outcome.reviewId)
  }

  return reviews.map((review) => {
    const outcome = activeOutcomes.find((record) => record.reviewId === review.id) || null
    const student = studentsById.get(review.studentId) || review.studentSnapshot || null
    const reviewFeedback = feedbackRecords.filter(
      (record) =>
        record.review?.id === review.id ||
        record.review?.reviewId === review.reviewId,
    )
    const feedbackProgress = getFeedbackProgress(review, reviewFeedback, membersById)

    return {
      ...feedbackProgress,
      feedbackRecords: reviewFeedback,
      finalOutcome: outcome?.finalDecision || review.outcome || '',
      isLegacyOutcome: !outcome && Boolean(review.outcome),
      outcome,
      review: { ...review, student },
    }
  })
}

export function getOutcomeDetails(user, outcomeId) {
  requireOutcomeManager(user)
  return getOutcomeOverview(user).find((row) => row.outcome?.id === outcomeId) || null
}

function validateOrThrow(data, reviews, outcomes, editingId = null) {
  const errors = validateOutcome(data, reviews, outcomes, editingId)
  const firstError = Object.values(errors)[0]
  if (firstError) {
    throw new Error(firstError)
  }
}

export function createOutcome(user, outcomeData) {
  requireOutcomeManager(user)
  if (!outcomeData || typeof outcomeData !== 'object' || Array.isArray(outcomeData)) {
    throw new Error('Provide valid outcome details before saving.')
  }
  const previousRecords = readOutcomeRecords()
  const reviews = getReviews()
  const review = findReview(reviews, outcomeData.reviewId)
  const normalizedData = {
    ...outcomeData,
    reviewId: review?.id || outcomeData.reviewId,
    committeeFeedbackSummary:
      typeof outcomeData.committeeFeedbackSummary === 'string'
        ? outcomeData.committeeFeedbackSummary.trim()
        : '',
    decisionRemarks:
      typeof outcomeData.decisionRemarks === 'string' ? outcomeData.decisionRemarks.trim() : '',
    requiredActions:
      typeof outcomeData.requiredActions === 'string' ? outcomeData.requiredActions.trim() : '',
    followUpDate: outcomeData.followUpDate || '',
  }
  validateOrThrow(normalizedData, reviews, previousRecords)
  if (!review) {
    throw new Error('The review selected for this outcome could not be found.')
  }

  const timestamp = getTimestamp()
  const legacyHistory = review.outcome
    ? [{
        finalDecision: review.outcome,
        decisionDate: '',
        updatedAt: '',
        source: 'legacy-review-record',
      }]
    : []
  const archivedHistory = previousRecords
    .filter((record) => record.reviewId === review.id && record.deletedAt)
    .flatMap((record) => [
      ...(record.history || []),
      { ...getOutcomeSnapshot(record), event: 'previously-archived', deletedAt: record.deletedAt },
    ])
  const outcome = {
    ...normalizedData,
    id: createOutcomeId(previousRecords),
    previousReviewStatus: review.status,
    createdAt: timestamp,
    updatedAt: timestamp,
    history: [...legacyHistory, ...archivedHistory],
  }
  persistOutcomeAndReviewStatus(
    [...previousRecords, outcome],
    previousRecords,
    review,
    getReviewOutcomeStatus(outcome.finalDecision),
  )
  return outcome
}

export function updateOutcome(user, outcomeId, outcomeData) {
  requireOutcomeManager(user)
  if (!outcomeData || typeof outcomeData !== 'object' || Array.isArray(outcomeData)) {
    throw new Error('Provide valid outcome details before saving.')
  }
  const previousRecords = readOutcomeRecords()
  const existingOutcome = previousRecords.find(
    (record) => record.id === outcomeId && !record.deletedAt,
  )
  if (!existingOutcome) {
    throw new Error('This review outcome could not be found.')
  }

  const reviews = getReviews()
  const review = findReview(reviews, existingOutcome.reviewId)
  if (!review) {
    throw new Error('The review associated with this outcome could not be found.')
  }

  const normalizedData = {
    ...outcomeData,
    reviewId: review.id,
    committeeFeedbackSummary:
      typeof outcomeData.committeeFeedbackSummary === 'string'
        ? outcomeData.committeeFeedbackSummary.trim()
        : '',
    decisionRemarks:
      typeof outcomeData.decisionRemarks === 'string' ? outcomeData.decisionRemarks.trim() : '',
    requiredActions:
      typeof outcomeData.requiredActions === 'string' ? outcomeData.requiredActions.trim() : '',
    followUpDate: outcomeData.followUpDate || '',
  }
  validateOrThrow(normalizedData, reviews, previousRecords, outcomeId)

  const timestamp = getTimestamp()
  const updatedOutcome = {
    ...existingOutcome,
    ...normalizedData,
    updatedAt: timestamp,
    history: [
      ...(existingOutcome.history || []),
      { ...getOutcomeSnapshot(existingOutcome), event: 'updated' },
    ],
  }
  const updatedRecords = previousRecords.map((record) =>
    record.id === outcomeId ? updatedOutcome : record,
  )

  persistOutcomeAndReviewStatus(
    updatedRecords,
    previousRecords,
    review,
    getReviewOutcomeStatus(updatedOutcome.finalDecision),
  )
  return updatedOutcome
}

export function deleteOutcome(user, outcomeId) {
  requireOutcomeManager(user)
  const previousRecords = readOutcomeRecords()
  const existingOutcome = previousRecords.find(
    (record) => record.id === outcomeId && !record.deletedAt,
  )
  if (!existingOutcome) {
    throw new Error('This review outcome could not be found.')
  }

  const reviews = getReviews()
  const review = findReview(reviews, existingOutcome.reviewId)
  const timestamp = getTimestamp()
  const archivedOutcome = {
    ...existingOutcome,
    deletedAt: timestamp,
    updatedAt: timestamp,
    history: [
      ...(existingOutcome.history || []),
      { ...getOutcomeSnapshot(existingOutcome), event: 'deleted', deletedAt: timestamp },
    ],
  }
  const updatedRecords = previousRecords.map((record) =>
    record.id === outcomeId ? archivedOutcome : record,
  )
  const currentOutcomeStatus = getReviewOutcomeStatus(existingOutcome.finalDecision)
  const shouldRestoreStatus = review && review.status === currentOutcomeStatus

  if (shouldRestoreStatus) {
    persistOutcomeAndReviewStatus(
      updatedRecords,
      previousRecords,
      review,
      existingOutcome.previousReviewStatus || 'Scheduled',
    )
  } else {
    writeStoredValue(STORAGE_KEYS.OUTCOMES, updatedRecords)
  }

  return archivedOutcome
}

export { getReviewOutcomeStatus }
