import { DEMO_DATA } from '../../../data/demoData.js'
import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'
import { getStudents } from '../../students/services/studentsService.js'

function getSeedSupervisor(id) {
  return DEMO_DATA.supervisors.find((supervisor) => supervisor.id === id)
}

export function normalizeSupervisor(supervisor) {
  const seed = getSeedSupervisor(supervisor.id)
  const fullName = supervisor.fullName || supervisor.name || seed?.fullName || seed?.name || ''

  return {
    ...supervisor,
    id: supervisor.id || supervisor.supervisorId,
    supervisorId: supervisor.supervisorId || seed?.supervisorId || supervisor.id || '',
    fullName,
    name: fullName,
    email: supervisor.email || seed?.email || '',
    department: supervisor.department || seed?.department || '',
    designation: supervisor.designation || seed?.designation || '',
    specialization: supervisor.specialization || seed?.specialization || '',
    contactNumber: supervisor.contactNumber || seed?.contactNumber || '',
    status: supervisor.status || seed?.status || 'Active',
  }
}

function isSupervisorRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    !Array.isArray(record) &&
    Boolean(record.id || record.supervisorId)
  )
}

function readSupervisorRecords({ allowFallback = true } = {}) {
  const result = readStoredData(STORAGE_KEYS.SUPERVISORS)

  if (result.status === 'valid' && Array.isArray(result.value)) {
    const hasInvalidRecords = result.value.some((record) => !isSupervisorRecord(record))
    if (hasInvalidRecords) {
      console.error('Stored supervisor data contains invalid records.')
      if (!allowFallback) {
        throw new Error('Supervisor data contains invalid records. Existing data was not changed.')
      }
    }

    return result.value.filter(isSupervisorRecord).map(normalizeSupervisor)
  }

  if (result.status === 'valid') {
    console.error('Stored supervisor data must be an array.')
  }
  if (allowFallback) {
    return DEMO_DATA.supervisors.map(normalizeSupervisor)
  }
  if (result.status === 'missing') {
    return DEMO_DATA.supervisors.map(normalizeSupervisor)
  }

  throw new Error('Supervisor data could not be read safely. Existing data was not changed.')
}

function toStoredSupervisor(supervisor) {
  const normalized = normalizeSupervisor(supervisor)
  return { ...normalized, name: normalized.fullName }
}

function hasDuplicate(supervisors, field, value, ignoredId = null) {
  const normalizedValue = value.trim().toLocaleLowerCase()
  return supervisors.some(
    (supervisor) =>
      supervisor.id !== ignoredId &&
      supervisor[field].trim().toLocaleLowerCase() === normalizedValue,
  )
}

function createInternalId() {
  if (globalThis.crypto?.randomUUID) {
    return `supervisor-${globalThis.crypto.randomUUID()}`
  }
  return `supervisor-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function readStudentsForDeletion() {
  const result = readStoredData(STORAGE_KEYS.STUDENTS)
  if (result.status === 'missing') {
    return DEMO_DATA.students
  }
  if (result.status === 'valid' && Array.isArray(result.value)) {
    const hasInvalidRecords = result.value.some(
      (student) =>
        student === null ||
        typeof student !== 'object' ||
        Array.isArray(student) ||
        !student.id,
    )
    if (hasInvalidRecords) {
      throw new Error('Student records could not be checked safely. Supervisor deletion was cancelled.')
    }
    return result.value
  }
  if (result.status === 'valid') {
    console.error('Stored student data must be an array.')
  }
  throw new Error('Student records could not be checked safely. Supervisor deletion was cancelled.')
}

export function getSupervisors() {
  return readSupervisorRecords()
}

export function getAssociatedStudents(supervisorId) {
  return getStudents().filter((student) => student.supervisorId === supervisorId)
}

export function addSupervisor(supervisorData) {
  const supervisors = readSupervisorRecords({ allowFallback: false })
  if (hasDuplicate(supervisors, 'supervisorId', supervisorData.supervisorId)) {
    throw new Error('A supervisor with this Supervisor ID already exists.')
  }
  if (hasDuplicate(supervisors, 'email', supervisorData.email)) {
    throw new Error('A supervisor with this email address already exists.')
  }

  const supervisor = toStoredSupervisor({ ...supervisorData, id: createInternalId() })
  writeStoredValue(STORAGE_KEYS.SUPERVISORS, [
    ...supervisors.map(toStoredSupervisor),
    supervisor,
  ])
  return supervisor
}

export function updateSupervisor(id, supervisorData) {
  const supervisors = readSupervisorRecords({ allowFallback: false })
  const existingSupervisor = supervisors.find((supervisor) => supervisor.id === id)
  if (!existingSupervisor) {
    throw new Error('This supervisor record could not be found.')
  }
  if (hasDuplicate(supervisors, 'supervisorId', supervisorData.supervisorId, id)) {
    throw new Error('A supervisor with this Supervisor ID already exists.')
  }
  if (hasDuplicate(supervisors, 'email', supervisorData.email, id)) {
    throw new Error('A supervisor with this email address already exists.')
  }

  const updatedSupervisor = toStoredSupervisor({ ...existingSupervisor, ...supervisorData, id })
  writeStoredValue(
    STORAGE_KEYS.SUPERVISORS,
    supervisors.map((supervisor) =>
      supervisor.id === id ? updatedSupervisor : toStoredSupervisor(supervisor),
    ),
  )
  return updatedSupervisor
}

export function deleteSupervisor(id) {
  const supervisors = readSupervisorRecords({ allowFallback: false })
  const supervisor = supervisors.find((record) => record.id === id)
  if (!supervisor) {
    throw new Error('This supervisor record could not be found.')
  }

  const assignedStudents = readStudentsForDeletion().filter(
    (student) => student.supervisorId === id,
  )
  if (assignedStudents.length > 0) {
    throw new Error(
      `${supervisor.fullName} has ${assignedStudents.length} assigned student${assignedStudents.length === 1 ? '' : 's'}. Unassign those students before deleting this supervisor.`,
    )
  }

  writeStoredValue(
    STORAGE_KEYS.SUPERVISORS,
    supervisors.filter((record) => record.id !== id).map(toStoredSupervisor),
  )
}
