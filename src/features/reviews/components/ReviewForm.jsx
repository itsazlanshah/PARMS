import { useState } from 'react'
import {
  REVIEW_STATUSES,
  REVIEW_TYPES,
  validateReview,
} from '../validation/reviewValidation.js'

const emptyReview = {
  studentId: '',
  reviewType: '',
  scheduledDate: '',
  scheduledTime: '',
  venue: '',
  committeeMemberIds: [],
  additionalNotes: '',
  status: 'Scheduled',
}

function ReviewField({ children, error, htmlFor, label }) {
  return (
    <div className="review-form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="review-field-error" id={`${htmlFor}-error`}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

function ReviewForm({
  committeeMembers,
  existingReviews,
  onCancel,
  onSave,
  review,
  saveError,
  students,
}) {
  const [form, setForm] = useState(() => ({
    ...emptyReview,
    ...review,
    committeeMemberIds: review?.committeeMemberIds ?? [],
  }))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(review)
  const reviewTypes = review && !REVIEW_TYPES.includes(review.reviewType)
    ? [...REVIEW_TYPES, review.reviewType]
    : REVIEW_TYPES
  const reviewStatuses = review && !REVIEW_STATUSES.includes(review.status)
    ? [...REVIEW_STATUSES, review.status]
    : REVIEW_STATUSES

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function updateCommitteeMember(event) {
    const { checked, value } = event.target
    setForm((current) => ({
      ...current,
      committeeMemberIds: checked
        ? [...current.committeeMemberIds, value]
        : current.committeeMemberIds.filter((memberId) => memberId !== value),
    }))
    setErrors((current) => ({ ...current, committeeMemberIds: '' }))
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
    const validationErrors = validateReview(
      form,
      existingReviews,
      review?.id,
      students,
      committeeMembers,
    )
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSave({
      ...form,
      venue: form.venue.trim(),
      additionalNotes: form.additionalNotes.trim(),
    })
  }

  return (
    <section aria-labelledby="review-form-heading" className="content-card review-form-card">
      <header className="section-header">
        <div>
          <h2 id="review-form-heading">{isEditing ? 'Edit Review' : 'Schedule a Review'}</h2>
          <p>Provide the schedule details and assign one or more committee members.</p>
        </div>
      </header>

      <form className="review-form" noValidate onSubmit={handleSubmit}>
        <ReviewField error={errors.studentId} htmlFor="studentId" label="Student">
          <select id="studentId" {...fieldProps('studentId')}>
            <option value="">Select student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.fullName} · {student.studentId}
              </option>
            ))}
          </select>
          {students.length === 0 ? (
            <span className="review-field-help" role="status">
              No students are available. Add a student before scheduling a review.
            </span>
          ) : null}
        </ReviewField>

        <ReviewField error={errors.reviewType} htmlFor="reviewType" label="Review Type">
          <select id="reviewType" {...fieldProps('reviewType')}>
            <option value="">Select review type</option>
            {reviewTypes.map((reviewType) => (
              <option key={reviewType} value={reviewType}>{reviewType}</option>
            ))}
          </select>
        </ReviewField>

        <ReviewField error={errors.scheduledDate} htmlFor="scheduledDate" label="Review Date">
          <input id="scheduledDate" type="date" {...fieldProps('scheduledDate')} />
        </ReviewField>

        <ReviewField error={errors.scheduledTime} htmlFor="scheduledTime" label="Review Time">
          <input id="scheduledTime" type="time" {...fieldProps('scheduledTime')} />
        </ReviewField>

        <ReviewField error={errors.venue} htmlFor="venue" label="Venue">
          <input id="venue" {...fieldProps('venue')} />
        </ReviewField>

        <fieldset
          aria-describedby={errors.committeeMemberIds ? 'committeeMemberIds-error' : 'committee-help'}
          className="review-form-field review-committee-field"
        >
          <legend>Committee Members</legend>
          {committeeMembers.length > 0 ? (
            <div className="review-committee-options">
              {committeeMembers.map((member) => (
                <label className="review-committee-option" key={member.id}>
                  <input
                    checked={form.committeeMemberIds.includes(member.id)}
                    name="committeeMemberIds"
                    onChange={updateCommitteeMember}
                    type="checkbox"
                    value={member.id}
                  />
                  <span>{member.name}</span>
                </label>
              ))}
            </div>
          ) : (
            <span className="review-field-help" role="status">
              No committee member accounts are available.
            </span>
          )}
          {errors.committeeMemberIds ? (
            <span className="review-field-error" id="committeeMemberIds-error">
              {errors.committeeMemberIds}
            </span>
          ) : null}
          <span className="review-field-help" id="committee-help">
            Select every committee member assigned to this review.
          </span>
        </fieldset>

        <ReviewField error={errors.status} htmlFor="status" label="Status">
          <select id="status" {...fieldProps('status')}>
            {reviewStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </ReviewField>

        <ReviewField error={errors.additionalNotes} htmlFor="additionalNotes" label="Additional Notes">
          <textarea id="additionalNotes" rows="3" {...fieldProps('additionalNotes')} />
        </ReviewField>

        {saveError ? <p className="review-form-error" role="alert">{saveError}</p> : null}

        <div className="review-form-actions">
          <button className="secondary-button" onClick={onCancel} type="button">Cancel</button>
          <button className="primary-button" type="submit">
            {isEditing ? 'Save Changes' : 'Schedule Review'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default ReviewForm
