import { useState } from 'react'
import CommitteeFeedbackSummary from './CommitteeFeedbackSummary.jsx'
import { FINAL_DECISIONS, validateOutcome } from '../validation/outcomeValidation.js'

const emptyOutcome = {
  reviewId: '',
  committeeFeedbackSummary: '',
  finalDecision: '',
  decisionRemarks: '',
  requiredActions: '',
  decisionDate: '',
  followUpDate: '',
}

function OutcomeField({ children, error, htmlFor, label }) {
  return (
    <div className="outcome-form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="outcome-field-error" id={`${htmlFor}-error`}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

function OutcomeForm({
  existingOutcomes,
  onCancel,
  onSave,
  outcome,
  outcomeRows,
  saveError,
  selectedReviewId,
}) {
  const [form, setForm] = useState(() => ({
    ...emptyOutcome,
    ...outcome,
    reviewId: outcome?.reviewId || selectedReviewId || '',
  }))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(outcome)
  const selectedRow = outcomeRows.find(
    (row) => row.review.id === form.reviewId || row.review.reviewId === form.reviewId,
  )
  const availableReviews = outcomeRows.filter(
    (row) => !row.outcome || row.outcome.id === outcome?.id,
  )

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'reviewId' ? { committeeFeedbackSummary: '' } : {}),
    }))
    setErrors((current) => ({
      ...current,
      [name]: '',
      ...(name === 'reviewId' ? { committeeFeedbackSummary: '' } : {}),
    }))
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
    const reviews = outcomeRows.map((row) => row.review)
    const validationErrors = validateOutcome(form, reviews, existingOutcomes, outcome?.id || null)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSave({
      ...form,
      committeeFeedbackSummary: form.committeeFeedbackSummary.trim(),
      decisionRemarks: form.decisionRemarks.trim(),
      requiredActions: form.requiredActions.trim(),
    })
  }

  return (
    <section
      aria-labelledby="outcome-form-heading"
      className="content-card outcome-form-card"
    >
      <header className="section-header">
        <div>
          <h2 id="outcome-form-heading">{isEditing ? 'Edit Review Outcome' : 'Record Review Outcome'}</h2>
          <p>Record the decision and required follow-up for an existing review.</p>
        </div>
      </header>

      <form className="outcome-form" noValidate onSubmit={handleSubmit}>
        <OutcomeField error={errors.reviewId} htmlFor="outcome-reviewId" label="Review ID">
          <select
            disabled={isEditing}
            id="outcome-reviewId"
            {...fieldProps('reviewId')}
          >
            <option value="">Select review</option>
            {availableReviews.map(({ review }) => (
              <option key={review.id} value={review.id}>
                {review.reviewId} · {review.student?.fullName || 'Student unavailable'} · {review.reviewType}
              </option>
            ))}
          </select>
          {outcomeRows.length === 0 ? (
            <span className="outcome-field-help" role="status">
              No reviews are available to record an outcome for.
            </span>
          ) : null}
        </OutcomeField>

        {selectedRow ? (
          <>
            <dl className="outcome-review-summary">
              <div><dt>Student Name</dt><dd>{selectedRow.review.student?.fullName || 'Unavailable'}</dd></div>
              <div><dt>Student ID</dt><dd>{selectedRow.review.student?.studentId || 'Unavailable'}</dd></div>
              <div><dt>Programme</dt><dd>{selectedRow.review.student?.program || selectedRow.review.student?.programme || 'Unavailable'}</dd></div>
              <div><dt>Review Type</dt><dd>{selectedRow.review.reviewType}</dd></div>
              <div><dt>Review Date</dt><dd>{selectedRow.review.scheduledDate || 'Not set'}</dd></div>
            </dl>
            <CommitteeFeedbackSummary outcomeRow={selectedRow} />
          </>
        ) : null}

        <OutcomeField
          error={errors.committeeFeedbackSummary}
          htmlFor="committeeFeedbackSummary"
          label="Committee Feedback Summary"
        >
          <textarea
            id="committeeFeedbackSummary"
            placeholder="Summarize the feedback shown above. If it is pending, accurately note that."
            rows="4"
            {...fieldProps('committeeFeedbackSummary')}
          />
          <span className="outcome-field-help">
            This summary is entered by the outcome manager; feedback records above are displayed as submitted.
          </span>
        </OutcomeField>

        <OutcomeField error={errors.finalDecision} htmlFor="finalDecision" label="Final Decision">
          <select id="finalDecision" {...fieldProps('finalDecision')}>
            <option value="">Select final decision</option>
            {FINAL_DECISIONS.map((decision) => (
              <option key={decision} value={decision}>{decision}</option>
            ))}
          </select>
        </OutcomeField>

        <OutcomeField error={errors.decisionRemarks} htmlFor="decisionRemarks" label="Decision Remarks">
          <textarea id="decisionRemarks" rows="3" {...fieldProps('decisionRemarks')} />
        </OutcomeField>

        <OutcomeField
          error={errors.requiredActions}
          htmlFor="requiredActions"
          label="Required Actions / Recommendations"
        >
          <textarea id="requiredActions" rows="3" {...fieldProps('requiredActions')} />
        </OutcomeField>

        <OutcomeField error={errors.decisionDate} htmlFor="decisionDate" label="Decision Date">
          <input id="decisionDate" type="date" {...fieldProps('decisionDate')} />
        </OutcomeField>

        <OutcomeField error={errors.followUpDate} htmlFor="followUpDate" label="Follow-up Date (optional)">
          <input id="followUpDate" type="date" {...fieldProps('followUpDate')} />
        </OutcomeField>

        {saveError ? <p className="outcome-form-error" role="alert">{saveError}</p> : null}

        <div className="outcome-form-actions">
          <button className="secondary-button" onClick={onCancel} type="button">Cancel</button>
          <button className="primary-button" type="submit">
            {isEditing ? 'Save Outcome Changes' : 'Record Outcome'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default OutcomeForm
