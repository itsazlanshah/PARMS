import { DEMO_DATA } from '../../../data/demoData.js'
import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'
import { normalizeStudent } from '../../students/services/studentsService.js'
import { REVIEW_STATUSES, validateReview } from '../validation/reviewValidation.js'

function isReviewRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    !Array.isArray(record) &&
    Boolean(record.id || record.reviewId)
  )
}

export function normalizeReview(review) {
  const id = review.id || review.reviewId
  const committeeMemberIds = Array.isArray(review.committeeMemberIds)
    ? review.committeeMemberIds.filter((memberId) => typeof memberId === 'string')
    : typeof review.committeeMemberId === 'string'
      ? [review.committeeMemberId]
      : []

  return {
    ...review,
    id,
    reviewId: review.reviewId || id,
    studentId: typeof review.studentId === 'string' ? review.studentId : '',
    reviewType: typeof review.reviewType === 'string' ? review.reviewType : '',
    scheduledDate: review.scheduledDate || review.date || '',
    scheduledTime: review.scheduledTime || review.time || '',
    venue: review.venue || '',
    committeeMemberIds,
    additionalNotes: review.additionalNotes || review.notes || '',
    status: review.status || 'Scheduled',
  }
}

function readReviewRecords({ allowFallback = true } = {}) {
  const result = readStoredData(STORAGE_KEYS.REVIEWS)

  if (result.status === 'valid' && Array.isArray(result.value)) {
    const hasInvalidRecords = result.value.some((record) => !isReviewRecord(record))
    if (hasInvalidRecords) {
      console.error('Stored review data contains invalid records.')
      if (!allowFallback) {
        throw new Error('Review data contains invalid records. Existing data was not changed.')
      }
    }

    return result.value.filter(isReviewRecord).map(normalizeReview)
  }

  if (result.status === 'missing') {
    return DEMO_DATA.reviews.map(normalizeReview)
  }

  if (result.status === 'valid') {
    console.error('Stored review data must be an array.')
  }

  if (allowFallback && result.status !== 'unavailable') {
    return DEMO_DATA.reviews.map(normalizeReview)
  }

  throw new Error('Review data could not be read safely. Existing data was not changed.')
}

function readUsers({ allowFallback = true } = {}) {
  const result = readStoredData(STORAGE_KEYS.USERS)
  if (result.status === 'valid' && Array.isArray(result.value)) {
    return result.value.filter(
      (user) =>
        user !== null &&
        typeof user === 'object' &&
        !Array.isArray(user) &&
        typeof user.id === 'string' &&
        typeof user.name === 'string' &&
        user.role === 'Committee Member',
    )
  }

  if (allowFallback && result.status !== 'unavailable') {
    return DEMO_DATA.users.filter((user) => user.role === 'Committee Member')
  }

  throw new Error('Committee member data could not be read safely. Existing data was not changed.')
}

function getStudentsForWrite() {
  const result = readStoredData(STORAGE_KEYS.STUDENTS)
  if (result.status === 'missing') {
    return DEMO_DATA.students.map(normalizeStudent)
  }
  if (result.status === 'valid' && Array.isArray(result.value)) {
    const hasInvalidRecords = result.value.some(
      (student) =>
        student === null ||
        typeof student !== 'object' ||
        Array.isArray(student) ||
        !student.id && !student.studentId && !student.registrationNumber,
    )
    if (hasInvalidRecords) {
      throw new Error('Student data contains invalid records. Existing data was not changed.')
    }
    return result.value.map(normalizeStudent)
  }
  if (result.status === 'valid') {
    console.error('Stored student data must be an array.')
  }
  throw new Error('Student data could not be read safely. Existing data was not changed.')
}

function validateOrThrow(review, existingReviews, editingId = null) {
  const errors = validateReview(
    review,
    existingReviews,
    editingId,
    getStudentsForWrite(),
    readUsers({ allowFallback: false }),
  )
  const firstError = Object.values(errors)[0]
  if (firstError) {
    throw new Error(firstError)
  }
}

function createReviewIdentifiers(reviews) {
  const existingIds = new Set(reviews.map((review) => review.id))
  const existingReviewIds = new Set(reviews.map((review) => review.reviewId))

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const token = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    const id = `review-${token}`
    const reviewId = `REV-${token.slice(0, 8).toLocaleUpperCase()}`

    if (!existingIds.has(id) && !existingReviewIds.has(reviewId)) {
      return { id, reviewId }
    }
  }

  throw new Error('A unique Review ID could not be generated. Please try again.')
}

function readFeedbackForDeletion() {
  const result = readStoredData(STORAGE_KEYS.FEEDBACK)
  if (result.status === 'missing') {
    return []
  }
  if (result.status === 'valid' && Array.isArray(result.value)) {
    const hasInvalidRecords = result.value.some(
      (feedback) =>
        feedback === null ||
        typeof feedback !== 'object' ||
        Array.isArray(feedback) ||
        typeof feedback.id !== 'string',
    )
    if (hasInvalidRecords) {
      throw new Error('Feedback records could not be checked safely. Review deletion was cancelled.')
    }
    return result.value
  }
  if (result.status === 'valid') {
    console.error('Stored feedback data must be an array.')
  }
  throw new Error('Feedback records could not be checked safely. Review deletion was cancelled.')
}

function readOutcomesForDeletion() {
  const result = readStoredData(STORAGE_KEYS.OUTCOMES)
  if (result.status === 'missing') {
    return []
  }
  if (
    result.status === 'valid' &&
    Array.isArray(result.value) &&
    result.value.every(
      (outcome) =>
        outcome !== null &&
        typeof outcome === 'object' &&
        !Array.isArray(outcome) &&
        typeof outcome.id === 'string' &&
        (typeof outcome.reviewId === 'string' ||
          (outcome.reviewId === null && typeof outcome.deletedAt === 'string')),
    )
  ) {
    return result.value
  }
  if (result.status === 'valid') {
    console.error('Stored outcome data could not be checked safely.')
  }
  throw new Error('Outcome records could not be checked safely. Review deletion was cancelled.')
}

export function getReviews() {
  return readReviewRecords()
}

export function getCommitteeMembers() {
  return readUsers().sort((first, second) => first.name.localeCompare(second.name))
}

export function addReview(reviewData) {
  const reviews = readReviewRecords({ allowFallback: false })
  const review = normalizeReview({
    ...reviewData,
    ...createReviewIdentifiers(reviews),
    status: reviewData.status || 'Scheduled',
    outcome: null,
  })

  validateOrThrow(review, reviews)
  writeStoredValue(STORAGE_KEYS.REVIEWS, [...reviews, review])
  return review
}

export function updateReview(id, reviewData) {
  const reviews = readReviewRecords({ allowFallback: false })
  const existingReview = reviews.find((review) => review.id === id)
  if (!existingReview) {
    throw new Error('This review record could not be found.')
  }

  const updatedReview = normalizeReview({ ...existingReview, ...reviewData, id })
  validateOrThrow(updatedReview, reviews, id)
  writeStoredValue(
    STORAGE_KEYS.REVIEWS,
    reviews.map((review) => (review.id === id ? updatedReview : review)),
  )
  return updatedReview
}

export function updateReviewStatus(id, status) {
  if (!REVIEW_STATUSES.includes(status)) {
    throw new Error('Select a valid review status.')
  }

  const reviews = readReviewRecords({ allowFallback: false })
  const existingReview = reviews.find((review) => review.id === id)
  if (!existingReview) {
    throw new Error('This review record could not be found.')
  }

  const updatedReview = normalizeReview({ ...existingReview, status })
  writeStoredValue(
    STORAGE_KEYS.REVIEWS,
    reviews.map((review) => (review.id === id ? updatedReview : review)),
  )
  return updatedReview
}

export function deleteReview(id) {
  const reviews = readReviewRecords({ allowFallback: false })
  const review = reviews.find((record) => record.id === id)
  if (!review) {
    throw new Error('This review record could not be found.')
  }

  const feedback = readFeedbackForDeletion()
  const outcomes = readOutcomesForDeletion()
  const deletedAt = new Date().toISOString()
  const updatedFeedback = feedback.map((record) =>
    record.reviewId === id
      ? {
          ...record,
          reviewId: null,
          reviewSnapshot: {
            id: review.id,
            reviewId: review.reviewId,
            reviewType: review.reviewType,
            scheduledDate: review.scheduledDate,
          },
        }
      : record,
  )
  const updatedOutcomes = outcomes.map((record) =>
    record.reviewId === id
      ? {
          ...record,
          reviewId: null,
          reviewSnapshot: {
            id: review.id,
            reviewId: review.reviewId,
            reviewType: review.reviewType,
            scheduledDate: review.scheduledDate,
          },
          deletedAt: record.deletedAt || deletedAt,
          updatedAt: deletedAt,
          history: [
            ...(Array.isArray(record.history) ? record.history : []),
            { event: 'review-deleted', deletedAt },
          ],
        }
      : record,
  )

  if (updatedOutcomes.some((record, index) => record !== outcomes[index])) {
    writeStoredValue(STORAGE_KEYS.OUTCOMES, updatedOutcomes)
  }
  if (updatedFeedback.some((record, index) => record !== feedback[index])) {
    writeStoredValue(STORAGE_KEYS.FEEDBACK, updatedFeedback)
  }
  writeStoredValue(
    STORAGE_KEYS.REVIEWS,
    reviews.filter((record) => record.id !== id),
  )
}

