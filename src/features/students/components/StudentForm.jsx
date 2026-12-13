import { useState } from 'react'
import { STUDENT_PROGRAMMES, STUDENT_STATUSES, validateStudent } from '../validation/studentValidation.js'

const emptyStudent = {
  studentId: '',
  fullName: '',
  email: '',
  programme: '',
  department: '',
  supervisorId: '',
  admissionDate: '',
  status: 'Active',
}

function StudentField({ children, error, htmlFor, label }) {
  const errorId = `${htmlFor}-error`
  return (
    <div className="student-form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="student-field-error" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

function StudentForm({ existingStudents, onCancel, onSave, saveError, student, supervisors }) {
  const [form, setForm] = useState(() => ({ ...emptyStudent, ...student }))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(student)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateStudent(form, existingStudents, student?.id)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSave({
      ...form,
      studentId: form.studentId.trim(),
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
    })
  }

  function fieldProps(name) {
    const errorId = `${name}-error`
    return {
      'aria-describedby': errors[name] ? errorId : undefined,
      'aria-invalid': Boolean(errors[name]),
      name,
      onChange: updateField,
      value: form[name],
    }
  }

  return (
    <section aria-labelledby="student-form-heading" className="content-card student-form-card">
      <header className="section-header">
        <div>
          <h2 id="student-form-heading">{isEditing ? 'Edit Student' : 'Add Student'}</h2>
          <p>Complete the student record fields below.</p>
        </div>
      </header>

      <form className="student-form" noValidate onSubmit={handleSubmit}>
        <StudentField error={errors.studentId} htmlFor="studentId" label="Student ID">
          <input autoComplete="off" id="studentId" {...fieldProps('studentId')} />
        </StudentField>
        <StudentField error={errors.fullName} htmlFor="fullName" label="Full Name">
          <input autoComplete="name" id="fullName" {...fieldProps('fullName')} />
        </StudentField>
        <StudentField error={errors.email} htmlFor="email" label="Email">
          <input autoComplete="email" id="email" type="email" {...fieldProps('email')} />
        </StudentField>
        <StudentField error={errors.programme} htmlFor="programme" label="Programme">
          <select id="programme" {...fieldProps('programme')}>
            <option value="">Select programme</option>
            {STUDENT_PROGRAMMES.map((programme) => (
              <option key={programme} value={programme}>{programme}</option>
            ))}
          </select>
        </StudentField>
        <StudentField error={errors.department} htmlFor="department" label="Department">
          <input id="department" {...fieldProps('department')} />
        </StudentField>
        <StudentField error={errors.supervisorId} htmlFor="supervisorId" label="Supervisor">
          <select id="supervisorId" {...fieldProps('supervisorId')}>
            <option value="">Select supervisor</option>
            {supervisors.map((supervisor) => (
              <option key={supervisor.id} value={supervisor.id}>
                {supervisor.name} · {supervisor.department}
              </option>
            ))}
          </select>
          {supervisors.length === 0 ? (
            <span className="student-field-error" role="status">
              No supervisors are available. Add a supervisor before saving a student record.
            </span>
          ) : null}
        </StudentField>
        <StudentField
          error={errors.admissionDate}
          htmlFor="admissionDate"
          label="Admission Date"
        >
          <input id="admissionDate" type="date" {...fieldProps('admissionDate')} />
        </StudentField>
        <StudentField error={errors.status} htmlFor="status" label="Status">
          <select id="status" {...fieldProps('status')}>
            {STUDENT_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </StudentField>

        {saveError ? (
          <p className="student-form-error" role="alert">
            {saveError}
          </p>
        ) : null}

        <div className="student-form-actions">
          <button className="secondary-button" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {isEditing ? 'Save Changes' : 'Add Student'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default StudentForm
