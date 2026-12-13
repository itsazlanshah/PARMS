import { DEMO_DATA } from '../../../data/demoData.js'
import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'
import { USER_ROLES } from '../../../utils/permissions.js'
import { getAssignedReviewDetails, getAssignedReviews } from '../../assigned-reviews/services/assignedReviewsService.js'
import { getCommitteeMembers, getReviews } from '../../reviews/services/reviewsService.js'
import { getStudents } from '../../students/services/studentsService.js'
import { validateFeedback } from '../validation/feedbackValidation.js'

function isFeedbackRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    !Array.isArray(record) &&
    typeof record.id === 'string' &&
    typeof record.committeeMemberId === 'string' &&
    (typeof record.reviewId === 'string' || record.reviewId === null)
  )
}

export function normalizeFeedback(feedback) {
  return {
    ...feedback,
    overallAssessment: feedback.overallAssessment || '',
    strengths: feedback.strengths || '',
    areasRequiringImprovement:
      feedback.areasRequiringImprovement || feedback.areasForImprovement || '',
    recommendations: feedback.recommendations || feedback.comments || '',
    finalRecommendation: feedback.finalRecommendation || feedback.recommendation || '',
    submittedAt: feedback.submittedAt || '',
    lastUpdatedAt:
      feedback.lastUpdatedAt || feedback.updatedAt || feedback.submittedAt || '',
    status: 'Submitted',
  }
}

function readFeedbackRecords({ allowFallback = true } = {}) {
  const result = readStoredData(STORAGE_KEYS.FEEDBACK)

  if (result.status === 'valid' && Array.isArray(result.value)) {
    const hasInvalidRecords = result.value.some((record) => !isFeedbackRecord(record))
    if (hasInvalidRecords) {
      console.error('Stored feedback data contains invalid records.')
      if (!allowFallback) {
        throw new Error('Feedback data contains invalid records. Existing data was not changed.')
      }
    }

    return result.value.filter(isFeedbackRecord).map(normalizeFeedback)
  }

  if (result.status === 'missing') {
    return DEMO_DATA.feedback.map(normalizeFeedback)
  }

  if (result.status === 'valid') {
    console.error('Stored feedback data must be an array.')
  }

  if (allowFallback && result.status !== 'unavailable') {
    return DEMO_DATA.feedback.map(normalizeFeedback)
  }

  throw new Error('Feedback data could not be read safely. Existing data was not changed.')
}

function requireCommitteeMember(user) {
  if (
    !user ||
    user.role !== USER_ROLES.COMMITTEE_MEMBER ||
    typeof user.id !== 'string' ||
    !user.id
  ) {
    throw new Error('Only a signed-in Committee Member can manage committee feedback.')
  }
}

function requireFeedbackAdministrator(user) {
  if (
    !user ||
    ![USER_ROLES.ADMINISTRATOR, USER_ROLES.COORDINATOR].includes(user.role)
  ) {
    throw new Error('Only Administrators and Academic Coordinators can view all feedback.')
  }
}

function createFeedbackId(records) {
  const ids = new Set(records.map((record) => record.id))
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const token = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    const id = `feedback-${token}`
    if (!ids.has(id)) {
      return id
    }
  }
  throw new Error('A unique feedback ID could not be generated. Please try again.')
}

function getTimestamp() {
  return new Date().toISOString()
}

export function getCommitteeFeedbackOverview(user) {
  requireCommitteeMember(user)
  const records = readFeedbackRecords()

  return getAssignedReviews(user).map((review) => {
    const matches = records.filter(
      (feedback) =>
        feedback.committeeMemberId === user.id &&
        (feedback.reviewId === review.id || feedback.reviewId === review.reviewId),
    )
    if (matches.length > 1) {
      throw new Error('Duplicate feedback records exist for this review and committee member.')
    }

    return {
      review,
      feedback: matches[0] || null,
      status: matches.length > 0 ? 'Submitted' : 'Pending',
    }
  })
}

export function getCommitteeFeedbackForReview(user, reviewId) {
  requireCommitteeMember(user)
  const review = getAssignedReviewDetails(user, reviewId)
  if (!review) {
    throw new Error('Feedback is available only for reviews assigned to your account.')
  }

  const records = readFeedbackRecords()
  const matches = records.filter(
    (feedback) =>
      feedback.committeeMemberId === user.id &&
      (feedback.reviewId === review.id || feedback.reviewId === review.reviewId),
  )
  if (matches.length > 1) {
    throw new Error('Duplicate feedback records exist for this review and committee member.')
  }
  return matches[0] || null
}

export function saveCommitteeFeedback(user, reviewId, feedbackData) {
  requireCommitteeMember(user)
  const review = getAssignedReviewDetails(user, reviewId)
  if (!review) {
    throw new Error('Feedback can be submitted only for reviews assigned to your account.')
  }

  const records = readFeedbackRecords({ allowFallback: false })
  const matches = records.filter(
    (feedback) =>
      feedback.committeeMemberId === user.id &&
      (feedback.reviewId === review.id || feedback.reviewId === review.reviewId),
  )
  if (matches.length > 1) {
    throw new Error('Duplicate feedback records exist for this review and committee member.')
  }

  const existingFeedback = matches[0] || null
  const normalizedData = {
    ...feedbackData,
    strengths: typeof feedbackData.strengths === 'string' ? feedbackData.strengths.trim() : '',
    areasRequiringImprovement:
      typeof feedbackData.areasRequiringImprovement === 'string'
        ? feedbackData.areasRequiringImprovement.trim()
        : '',
    recommendations:
      typeof feedbackData.recommendations === 'string'
        ? feedbackData.recommendations.trim()
        : '',
  }
  const errors = validateFeedback(normalizedData, existingFeedback)
  const firstError = Object.values(errors)[0]
  if (firstError) {
    throw new Error(firstError)
  }

  const now = getTimestamp()
  const savedFeedback = normalizeFeedback({
    ...existingFeedback,
    ...normalizedData,
    id: existingFeedback?.id || createFeedbackId(records),
    reviewId: review.id,
    committeeMemberId: user.id,
    submittedAt: existingFeedback?.submittedAt || now,
    lastUpdatedAt: now,
    updatedAt: now,
    comments: normalizedData.recommendations,
    recommendation: normalizedData.finalRecommendation,
    status: 'Submitted',
  })
  const updatedRecords = existingFeedback
    ? records.map((record) => (record.id === existingFeedback.id ? savedFeedback : record))
    : [...records, savedFeedback]

  writeStoredValue(STORAGE_KEYS.FEEDBACK, updatedRecords)
  return savedFeedback
}

export function getAdministrativeFeedback(user) {
  requireFeedbackAdministrator(user)

  const feedbackRecords = readFeedbackRecords()
  const reviews = getReviews()
  const studentsById = new Map(getStudents().map((student) => [student.id, student]))
  const membersById = new Map(
    getCommitteeMembers().map((member) => [member.id, member]),
  )
  const reviewsById = new Map(
    reviews.flatMap((review) => [
      [review.id, review],
      [review.reviewId, review],
    ]),
  )

  return feedbackRecords.map((feedback) => {
    const review = feedback.reviewId ? reviewsById.get(feedback.reviewId) : null
    const student = review ? studentsById.get(review.studentId) || null : null
    const committeeMember = membersById.get(feedback.committeeMemberId) || null

    return {
      ...feedback,
      review,
      displayReviewId:
        review?.reviewId || feedback.reviewSnapshot?.reviewId || feedback.reviewId || 'Unavailable',
      student,
      studentName: student?.fullName || review?.studentSnapshot?.fullName || 'Student unavailable',
      committeeMemberName: committeeMember?.name || `Unknown member (${feedback.committeeMemberId})`,
      status: 'Submitted',
    }
  })
}
