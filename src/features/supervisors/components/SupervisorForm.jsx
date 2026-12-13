import { useState } from 'react'
import { SUPERVISOR_STATUSES, validateSupervisor } from '../validation/supervisorValidation.js'

const emptySupervisor = {
  supervisorId: '',
  fullName: '',
  email: '',
  department: '',
  designation: '',
  specialization: '',
  contactNumber: '',
  status: 'Active',
}

function SupervisorField({ children, error, htmlFor, label }) {
  const errorId = `${htmlFor}-error`
  return (
    <div className="supervisor-form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="supervisor-field-error" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

function SupervisorForm({
  existingSupervisors,
  onCancel,
  onSave,
  saveError,
  supervisor,
}) {
  const [form, setForm] = useState(() => ({ ...emptySupervisor, ...supervisor }))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(supervisor)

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
    const validationErrors = validateSupervisor(form, existingSupervisors, supervisor?.id)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSave({
      ...form,
      supervisorId: form.supervisorId.trim(),
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      designation: form.designation.trim(),
      specialization: form.specialization.trim(),
      contactNumber: form.contactNumber.trim(),
    })
  }

  return (
    <section
      aria-labelledby="supervisor-form-heading"
      className="content-card supervisor-form-card"
    >
      <header className="section-header">
        <div>
          <h2 id="supervisor-form-heading">
            {isEditing ? 'Edit Supervisor' : 'Add Supervisor'}
          </h2>
          <p>Complete the supervisor record fields below.</p>
        </div>
      </header>

      <form className="supervisor-form" noValidate onSubmit={handleSubmit}>
        <SupervisorField error={errors.supervisorId} htmlFor="supervisorId" label="Supervisor ID">
          <input autoComplete="off" id="supervisorId" {...fieldProps('supervisorId')} />
        </SupervisorField>
        <SupervisorField error={errors.fullName} htmlFor="fullName" label="Full Name">
          <input autoComplete="name" id="fullName" {...fieldProps('fullName')} />
        </SupervisorField>
        <SupervisorField error={errors.email} htmlFor="email" label="Email">
          <input
            autoComplete="email"
            id="email"
            type="email"
            {...fieldProps('email')}
          />
        </SupervisorField>
        <SupervisorField error={errors.department} htmlFor="department" label="Department">
          <input id="department" {...fieldProps('department')} />
        </SupervisorField>
        <SupervisorField error={errors.designation} htmlFor="designation" label="Designation">
          <input id="designation" {...fieldProps('designation')} />
        </SupervisorField>
        <SupervisorField
          error={errors.specialization}
          htmlFor="specialization"
          label="Specialization"
        >
          <input id="specialization" {...fieldProps('specialization')} />
        </SupervisorField>
        <SupervisorField
          error={errors.contactNumber}
          htmlFor="contactNumber"
          label="Contact Number"
        >
          <input
            autoComplete="tel"
            id="contactNumber"
            inputMode="tel"
            type="tel"
            {...fieldProps('contactNumber')}
          />
        </SupervisorField>
        <SupervisorField error={errors.status} htmlFor="status" label="Status">
          <select id="status" {...fieldProps('status')}>
            {SUPERVISOR_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </SupervisorField>

        {saveError ? (
          <p className="supervisor-form-error" role="alert">
            {saveError}
          </p>
        ) : null}

        <div className="supervisor-form-actions">
          <button className="secondary-button" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {isEditing ? 'Save Changes' : 'Add Supervisor'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default SupervisorForm
