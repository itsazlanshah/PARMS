import { useState } from 'react'
import {
  FINAL_RECOMMENDATIONS,
  OVERALL_ASSESSMENTS,
  validateFeedback,
} from '../validation/feedbackValidation.js'

const emptyFeedback = {
  overallAssessment: '',
  strengths: '',
  areasRequiringImprovement: '',
  recommendations: '',
  finalRecommendation: '',
}

function FeedbackField({ children, error, htmlFor, label }) {
  return (
    <div className="feedback-form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="feedback-field-error" id={`${htmlFor}-error`}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

function FeedbackForm({ member, onCancel, onSave, review, saveError, submittedFeedback }) {
  const [form, setForm] = useState(() => ({
    ...emptyFeedback,
    ...submittedFeedback,
    areasRequiringImprovement:
      submittedFeedback?.areasRequiringImprovement || '',
  }))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(submittedFeedback)
  const finalRecommendations = submittedFeedback?.finalRecommendation &&
    !FINAL_RECOMMENDATIONS.includes(submittedFeedback.finalRecommendation)
    ? [...FINAL_RECOMMENDATIONS, submittedFeedback.finalRecommendation]
    : FINAL_RECOMMENDATIONS

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function fieldProps(name) {
    return {
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
      'aria-invalid': Boolean(errors[name]),
      name,
      onChange: updateField,
      value: form[name],
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateFeedback(form, submittedFeedback)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSave({
      overallAssessment: form.overallAssessment,
      strengths: form.strengths.trim(),
      areasRequiringImprovement: form.areasRequiringImprovement.trim(),
      recommendations: form.recommendations.trim(),
      finalRecommendation: form.finalRecommendation,
    })
  }

  return (
    <section
      aria-labelledby="feedback-form-heading"
      className="content-card feedback-form-card"
    >
      <header className="section-header">
        <div>
          <h2 id="feedback-form-heading">{isEditing ? 'Edit Feedback' : 'Submit Feedback'}</h2>
          <p>Complete each assessment field to save your committee feedback.</p>
        </div>
      </header>

      <dl className="feedback-review-summary">
        <div><dt>Review ID</dt><dd>{review.reviewId}</dd></div>
        <div>
          <dt>Student Name</dt>
          <dd>{review.student?.fullName || review.studentSnapshot?.fullName || 'Student unavailable'}</dd>
        </div>
        <div><dt>Review Type</dt><dd>{review.reviewType}</dd></div>
        <div><dt>Committee Member</dt><dd>{member.name}</dd></div>
        <div><dt>Review Date</dt><dd>{review.scheduledDate || 'Not set'}</dd></div>
      </dl>

      <form className="feedback-form" noValidate onSubmit={handleSubmit}>
        <FeedbackField
          error={errors.overallAssessment}
          htmlFor="overallAssessment"
          label="Overall Assessment"
        >
          <select id="overallAssessment" {...fieldProps('overallAssessment')}>
            <option value="">Select assessment</option>
            {OVERALL_ASSESSMENTS.map((assessment) => (
              <option key={assessment} value={assessment}>{assessment}</option>
            ))}
          </select>
        </FeedbackField>

        <FeedbackField error={errors.strengths} htmlFor="strengths" label="Strengths / Positive Observations">
          <textarea id="strengths" rows="3" {...fieldProps('strengths')} />
        </FeedbackField>

        <FeedbackField
          error={errors.areasRequiringImprovement}
          htmlFor="areasRequiringImprovement"
          label="Areas Requiring Improvement"
        >
          <textarea id="areasRequiringImprovement" rows="3" {...fieldProps('areasRequiringImprovement')} />
        </FeedbackField>

        <FeedbackField
          error={errors.recommendations}
          htmlFor="recommendations"
          label="Recommendations"
        >
          <textarea id="recommendations" rows="3" {...fieldProps('recommendations')} />
        </FeedbackField>

        <FeedbackField
          error={errors.finalRecommendation}
          htmlFor="finalRecommendation"
          label="Final Recommendation"
        >
          <select id="finalRecommendation" {...fieldProps('finalRecommendation')}>
            <option value="">Select final recommendation</option>
            {finalRecommendations.map((recommendation) => (
              <option key={recommendation} value={recommendation}>{recommendation}</option>
            ))}
          </select>
        </FeedbackField>

        {saveError ? <p className="feedback-form-error" role="alert">{saveError}</p> : null}

        <div className="feedback-form-actions">
          <button className="secondary-button" onClick={onCancel} type="button">Cancel</button>
          <button className="primary-button" type="submit">
            {isEditing ? 'Save Feedback Changes' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default FeedbackForm
