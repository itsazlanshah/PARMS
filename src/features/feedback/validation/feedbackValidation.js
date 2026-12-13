export const OVERALL_ASSESSMENTS = [
  'Excellent',
  'Good',
  'Satisfactory',
  'Needs Improvement',
]

export const FINAL_RECOMMENDATIONS = [
  'Recommended to Continue',
  'Continue with Improvements',
  'Major Revisions Required',
  'Not Recommended',
]

export function validateFeedback(feedback, existingFeedback = null) {
  const errors = {}

  if (!feedback.overallAssessment) {
    errors.overallAssessment = 'Select an overall assessment.'
  } else if (
    !OVERALL_ASSESSMENTS.includes(feedback.overallAssessment) &&
    feedback.overallAssessment !== existingFeedback?.overallAssessment
  ) {
    errors.overallAssessment = 'Select a valid overall assessment.'
  }

  if (typeof feedback.strengths !== 'string' || !feedback.strengths.trim()) {
    errors.strengths = 'Strengths and positive observations are required.'
  }

  if (
    typeof feedback.areasRequiringImprovement !== 'string' ||
    !feedback.areasRequiringImprovement.trim()
  ) {
    errors.areasRequiringImprovement = 'Areas requiring improvement are required.'
  }

  if (typeof feedback.recommendations !== 'string' || !feedback.recommendations.trim()) {
    errors.recommendations = 'Recommendations are required.'
  }

  if (!feedback.finalRecommendation) {
    errors.finalRecommendation = 'Select a final recommendation.'
  } else if (
    !FINAL_RECOMMENDATIONS.includes(feedback.finalRecommendation) &&
    feedback.finalRecommendation !== existingFeedback?.finalRecommendation
  ) {
    errors.finalRecommendation = 'Select a valid final recommendation.'
  }

  return errors
}
