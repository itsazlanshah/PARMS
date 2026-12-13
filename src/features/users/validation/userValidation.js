import { USER_ROLES } from '../../../utils/permissions.js'

export const USER_STATUSES = ['Active', 'Inactive']

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const validRoles = Object.values(USER_ROLES)

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLocaleLowerCase() : ''
}

export function getUserStatus(user) {
  return user?.status === 'Inactive' ? 'Inactive' : 'Active'
}

export function validateUser(userData, existingUsers, editingId = null, includePassword = false) {
  const data = userData && typeof userData === 'object' ? userData : {}
  const users = Array.isArray(existingUsers) ? existingUsers : []
  const errors = {}
  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const email = normalizeEmail(data.email)

  if (!name) {
    errors.name = 'Full name is required.'
  }

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.'
  } else if (
    users.some(
      (user) =>
        user.id !== editingId &&
        normalizeEmail(user.email) === email,
    )
  ) {
    errors.email = 'A user with this email address already exists.'
  }

  if (!validRoles.includes(data.role)) {
    errors.role = 'Select a valid user role.'
  }

  if (includePassword) {
    if (typeof data.password !== 'string' || !data.password) {
      errors.password = 'Temporary password is required.'
    } else if (data.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }

    if (typeof data.confirmPassword !== 'string' || !data.confirmPassword) {
      errors.confirmPassword = 'Confirm the temporary password.'
    } else if (data.confirmPassword !== data.password) {
      errors.confirmPassword = 'Passwords do not match.'
    }
  }

  return errors
}
