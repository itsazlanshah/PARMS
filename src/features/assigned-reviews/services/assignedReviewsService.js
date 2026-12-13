import {
  getCommitteeMembers,
  getReviews,
} from '../../reviews/services/reviewsService.js'
import { getStudents } from '../../students/services/studentsService.js'
import { getSupervisors } from '../../supervisors/services/supervisorsService.js'
import { USER_ROLES } from '../../../utils/permissions.js'

function requireCommitteeMember(user) {
  if (
    !user ||
    user.role !== USER_ROLES.COMMITTEE_MEMBER ||
    typeof user.id !== 'string' ||
    !user.id
  ) {
    throw new Error('Only a signed-in Committee Member can access assigned reviews.')
  }
}

export function getAssignedReviews(user) {
  requireCommitteeMember(user)

  const studentsById = new Map(getStudents().map((student) => [student.id, student]))
  const supervisorsById = new Map(
    getSupervisors().map((supervisor) => [supervisor.id, supervisor]),
  )
  const membersById = new Map(
    getCommitteeMembers().map((member) => [member.id, member]),
  )

  return getReviews()
    .filter((review) => review.committeeMemberIds.includes(user.id))
    .map((review) => {
      const student = studentsById.get(review.studentId) || null
      return {
        ...review,
        student,
        supervisor: student
          ? supervisorsById.get(student.supervisorId) || null
          : null,
        otherCommitteeMembers: review.committeeMemberIds
          .filter((memberId) => memberId !== user.id)
          .map((memberId) => membersById.get(memberId))
          .filter(Boolean),
      }
    })
}

export function getAssignedReviewDetails(user, reviewId) {
  return getAssignedReviews(user).find(
    (review) => review.id === reviewId || review.reviewId === reviewId,
  ) || null
}
