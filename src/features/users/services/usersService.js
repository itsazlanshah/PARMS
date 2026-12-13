import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'
import { USER_ROLES } from '../../../utils/permissions.js'
import { getUserStatus, USER_STATUSES, validateUser } from '../validation/userValidation.js'

const validRoles = Object.values(USER_ROLES)

function isUserRecord(user) {
  return (
    user !== null &&
    typeof user === 'object' &&
    !Array.isArray(user) &&
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    validRoles.includes(user.role) &&
    (user.password === undefined || typeof user.password === 'string') &&
    (user.status === undefined || USER_STATUSES.includes(user.status))
  )
}

function requireAdministrator(actor, users) {
  if (!actor || actor.role !== USER_ROLES.ADMINISTRATOR) {
    throw new Error('Only Administrators can manage user accounts.')
  }

  const storedActor = users.find((user) => user.id === actor.id)
  if (
    !storedActor ||
    storedActor.role !== USER_ROLES.ADMINISTRATOR ||
    getUserStatus(storedActor) !== 'Active'
  ) {
    throw new Error('An active Administrator account is required to manage users.')
  }
}

function readUserRecords() {
  const result = readStoredData(STORAGE_KEYS.USERS)

  if (result.status === 'missing') {
    return []
  }

  if (result.status === 'valid' && Array.isArray(result.value)) {
    if (result.value.some((user) => !isUserRecord(user))) {
      throw new Error('User data contains invalid records. Existing data was not changed.')
    }
    return result.value
  }

  if (result.status === 'valid') {
    console.error('Stored user data must be an array.')
  }
  throw new Error('User data could not be read safely. Existing data was not changed.')
}

function createUserId(users) {
  const existingIds = new Set(users.map((user) => user.id))

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const token = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    const id = `user-${token}`
    if (!existingIds.has(id)) {
      return id
    }
  }

  throw new Error('A unique user ID could not be generated. Please try again.')
}

function getTimestamp() {
  return new Date().toISOString()
}

function validateOrThrow(data, users, editingId = null, includePassword = false) {
  const errors = validateUser(data, users, editingId, includePassword)
  const firstError = Object.values(errors)[0]
  if (firstError) {
    throw new Error(firstError)
  }
}

function countActiveAdministrators(users) {
  return users.filter(
    (user) =>
      user.role === USER_ROLES.ADMINISTRATOR &&
      getUserStatus(user) === 'Active',
  ).length
}

export function getUsers(actor) {
  const users = readUserRecords()
  requireAdministrator(actor, users)
  return users
}

export function summarizeUsers(users) {
  const records = Array.isArray(users) ? users : []
  return {
    total: records.length,
    administrators: records.filter((user) => user.role === USER_ROLES.ADMINISTRATOR).length,
    coordinators: records.filter((user) => user.role === USER_ROLES.COORDINATOR).length,
    committeeMembers: records.filter((user) => user.role === USER_ROLES.COMMITTEE_MEMBER).length,
    active: records.filter((user) => getUserStatus(user) === 'Active').length,
    inactive: records.filter((user) => getUserStatus(user) === 'Inactive').length,
  }
}

export function getUserSummary(actor) {
  return summarizeUsers(getUsers(actor))
}

export function createUser(actor, userData) {
  const users = readUserRecords()
  requireAdministrator(actor, users)
  validateOrThrow(userData, users, null, true)

  const timestamp = getTimestamp()
  const user = {
    id: createUserId(users),
    name: userData.name.trim(),
    email: userData.email.trim().toLocaleLowerCase(),
    password: userData.password,
    role: userData.role,
    status: 'Active',
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  writeStoredValue(STORAGE_KEYS.USERS, [...users, user])
  return user
}

export function updateUser(actor, userId, userData) {
  const users = readUserRecords()
  requireAdministrator(actor, users)
  const existingUser = users.find((user) => user.id === userId)

  if (!existingUser) {
    throw new Error('This user account could not be found.')
  }

  validateOrThrow(userData, users, userId)

  if (
    existingUser.role === USER_ROLES.ADMINISTRATOR &&
    getUserStatus(existingUser) === 'Active' &&
    userData.role !== USER_ROLES.ADMINISTRATOR &&
    countActiveAdministrators(users) <= 1
  ) {
    throw new Error('The last active Administrator cannot be demoted.')
  }

  if (actor.id === userId && userData.role !== existingUser.role) {
    throw new Error('You cannot change your own Administrator role.')
  }

  const updatedUser = {
    ...existingUser,
    name: userData.name.trim(),
    email: userData.email.trim().toLocaleLowerCase(),
    role: userData.role,
    updatedAt: getTimestamp(),
  }

  writeStoredValue(
    STORAGE_KEYS.USERS,
    users.map((user) => (user.id === userId ? updatedUser : user)),
  )
  return updatedUser
}

export function setUserStatus(actor, userId, status) {
  const users = readUserRecords()
  requireAdministrator(actor, users)
  if (!USER_STATUSES.includes(status)) {
    throw new Error('Select a valid account status.')
  }

  const existingUser = users.find((user) => user.id === userId)
  if (!existingUser) {
    throw new Error('This user account could not be found.')
  }

  if (
    status === 'Inactive' &&
    getUserStatus(existingUser) === 'Active' &&
    existingUser.role === USER_ROLES.ADMINISTRATOR &&
    countActiveAdministrators(users) <= 1
  ) {
    throw new Error('The last active Administrator cannot be deactivated.')
  }

  if (actor.id === userId && status === 'Inactive') {
    throw new Error('You cannot deactivate your own account.')
  }

  const updatedUser = {
    ...existingUser,
    status,
    updatedAt: getTimestamp(),
  }
  writeStoredValue(
    STORAGE_KEYS.USERS,
    users.map((user) => (user.id === userId ? updatedUser : user)),
  )
  return updatedUser
}
