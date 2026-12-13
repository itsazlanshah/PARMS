import { useState } from 'react'
import { USER_ROLES } from '../../../utils/permissions.js'
import { validateUser } from '../validation/userValidation.js'

const emptyUser = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: '',
}

function UserField({ children, error, htmlFor, label }) {
  const errorId = `${htmlFor}-error`
  return (
    <div className="user-form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="user-field-error" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

function UserForm({ existingUsers, onCancel, onSave, saveError, user, userIsCurrent }) {
  const [form, setForm] = useState(() => ({
    ...emptyUser,
    ...(user
      ? {
          name: user.name,
          email: user.email,
          role: user.role,
        }
      : {}),
  }))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(user)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateUser(form, existingUsers, user?.id, !isEditing)
    if (userIsCurrent && form.role !== user.role) {
      validationErrors.role = 'You cannot change your own Administrator role.'
    }
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSave({
      name: form.name.trim(),
      email: form.email.trim().toLocaleLowerCase(),
      role: form.role,
      ...(!isEditing
        ? { password: form.password, confirmPassword: form.confirmPassword }
        : {}),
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
    <section aria-labelledby="user-form-heading" className="content-card user-form-card">
      <header className="section-header">
        <div>
          <h2 id="user-form-heading">{isEditing ? 'Edit User' : 'Add User'}</h2>
          <p>
            {isEditing
              ? 'Update this account’s name, email address, or role.'
              : 'Create a demonstration account with a temporary password.'}
          </p>
        </div>
      </header>

      <form className="user-form" noValidate onSubmit={handleSubmit}>
        <UserField error={errors.name} htmlFor="user-name" label="Full Name">
          <input autoComplete="name" id="user-name" {...fieldProps('name')} />
        </UserField>

        <UserField error={errors.email} htmlFor="user-email" label="Email Address">
          <input autoComplete="email" id="user-email" type="email" {...fieldProps('email')} />
        </UserField>

        {isEditing ? (
          <p className="user-form-note">
            The existing password is preserved. Password management is not available here.
          </p>
        ) : (
          <>
            <UserField error={errors.password} htmlFor="user-password" label="Temporary Password">
              <input
                autoComplete="new-password"
                id="user-password"
                type="password"
                {...fieldProps('password')}
              />
            </UserField>
            <UserField error={errors.confirmPassword} htmlFor="user-confirm-password" label="Confirm Password">
              <input
                autoComplete="new-password"
                id="user-confirm-password"
                type="password"
                {...fieldProps('confirmPassword')}
              />
            </UserField>
          </>
        )}

        <UserField error={errors.role} htmlFor="user-role" label="Role">
          <select disabled={userIsCurrent} id="user-role" {...fieldProps('role')}>
            <option value="">Select role</option>
            {Object.values(USER_ROLES).map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          {userIsCurrent ? (
            <span className="user-form-note">Your Administrator role cannot be changed.</span>
          ) : null}
        </UserField>

        {saveError ? <p className="user-form-error" role="alert">{saveError}</p> : null}

        <div className="user-form-actions">
          <button className="secondary-button" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="primary-button" type="submit">
            {isEditing ? 'Save Changes' : 'Add User'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default UserForm
