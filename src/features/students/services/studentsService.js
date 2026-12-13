import { DEMO_DATA } from '../../../data/demoData.js'
import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'

function getSeedStudent(studentId) {
  return DEMO_DATA.students.find((student) => student.id === studentId)
}

export function normalizeStudent(student) {
  const seed = getSeedStudent(student.id)
  const program = student.program || seed?.program || ''

  return {
    ...student,
    id: student.id || student.studentId || student.registrationNumber,
    studentId: student.studentId || student.registrationNumber || seed?.studentId || '',
    fullName: student.fullName || student.name || seed?.fullName || '',
    email: student.email || seed?.email || '',
    programme:
      student.programme ||
      seed?.programme ||
      (program.toLocaleLowerCase().startsWith('ph.d') ? 'Ph.D.' : 'MS/MPhil'),
    department: student.department || seed?.department || '',
    supervisorId: student.supervisorId || seed?.supervisorId || '',
    admissionDate: student.admissionDate || seed?.admissionDate || '',
    status: student.status || seed?.status || 'Active',
  }
}

function readStudentRecords({ allowFallback = true } = {}) {
  const result = readStoredData(STORAGE_KEYS.STUDENTS)

  if (result.status === 'valid' && Array.isArray(result.value)) {
    const isStudentRecord = (record) =>
      record !== null &&
      typeof record === 'object' &&
      !Array.isArray(record) &&
      Boolean(record.id || record.studentId || record.registrationNumber)
    const hasInvalidRecords = result.value.some((record) => !isStudentRecord(record))

    if (hasInvalidRecords) {
      console.error('Stored student data contains invalid records.')
      if (!allowFallback) {
        throw new Error('Student data contains invalid records. Existing data was not changed.')
      }
    }

    return result.value.filter(isStudentRecord).map(normalizeStudent)
  }

  if (result.status === 'valid' && !Array.isArray(result.value)) {
    console.error('Stored student data must be an array.')
  }

  if (allowFallback && result.status !== 'unavailable') {
    return DEMO_DATA.students.map(normalizeStudent)
  }

  if (result.status === 'missing') {
    return DEMO_DATA.students.map(normalizeStudent)
  }

  throw new Error('Student data could not be read safely. Existing data was not changed.')
}

function toStoredStudent(student) {
  const normalized = normalizeStudent(student)
  return {
    ...normalized,
    name: normalized.fullName,
    registrationNumber: normalized.studentId,
    program: `${normalized.programme} ${normalized.department}`,
  }
}

function studentIdExists(students, studentId, ignoredId = null) {
  const normalizedId = studentId.trim().toLocaleLowerCase()
  return students.some(
    (student) =>
      student.id !== ignoredId &&
      student.studentId.trim().toLocaleLowerCase() === normalizedId,
  )
}

function createInternalId() {
  if (globalThis.crypto?.randomUUID) {
    return `student-${globalThis.crypto.randomUUID()}`
  }
  return `student-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function getStudents() {
  return readStudentRecords()
}

export function getSupervisors() {
  const result = readStoredData(STORAGE_KEYS.SUPERVISORS)
  if (result.status === 'valid' && Array.isArray(result.value)) {
    return result.value
  }

  if (result.status === 'valid') {
    console.error('Stored supervisor data must be an array; using demo supervisors.')
  }
  return DEMO_DATA.supervisors
}

export function addStudent(studentData) {
  const students = readStudentRecords({ allowFallback: false })
  if (studentIdExists(students, studentData.studentId)) {
    throw new Error('A student with this Student ID already exists.')
  }

  const student = toStoredStudent({ ...studentData, id: createInternalId() })
  writeStoredValue(STORAGE_KEYS.STUDENTS, [...students.map(toStoredStudent), student])
  return student
}

export function updateStudent(id, studentData) {
  const students = readStudentRecords({ allowFallback: false })
  const existingStudent = students.find((student) => student.id === id)
  if (!existingStudent) {
    throw new Error('This student record could not be found.')
  }
  if (studentIdExists(students, studentData.studentId, id)) {
    throw new Error('A student with this Student ID already exists.')
  }

  const updatedStudent = toStoredStudent({ ...existingStudent, ...studentData, id })
  writeStoredValue(
    STORAGE_KEYS.STUDENTS,
    students.map((student) => (student.id === id ? updatedStudent : toStoredStudent(student))),
  )
  return updatedStudent
}

function readReviewsForDeletion() {
  const result = readStoredData(STORAGE_KEYS.REVIEWS)
  if (result.status === 'missing') {
    return []
  }
  if (result.status === 'valid' && Array.isArray(result.value)) {
    return result.value
  }
  if (result.status === 'valid') {
    console.error('Stored review data must be an array.')
  }
  throw new Error('Review data could not be read safely. Student deletion was cancelled.')
}

export function getRelatedReviewCount(studentId) {
  return readReviewsForDeletion().filter((review) => review.studentId === studentId).length
}

export function deleteStudent(id) {
  const students = readStudentRecords({ allowFallback: false })
  const student = students.find((record) => record.id === id)
  if (!student) {
    throw new Error('This student record could not be found.')
  }

  const reviews = readReviewsForDeletion()
  const updatedReviews = reviews.map((review) =>
    review.studentId === id
      ? {
          ...review,
          studentId: null,
          studentSnapshot: {
            id: student.id,
            studentId: student.studentId,
            fullName: student.fullName,
          },
        }
      : review,
  )

  if (updatedReviews.some((review, index) => review !== reviews[index])) {
    writeStoredValue(STORAGE_KEYS.REVIEWS, updatedReviews)
  }
  writeStoredValue(
    STORAGE_KEYS.STUDENTS,
    students.filter((record) => record.id !== id).map(toStoredStudent),
  )
}
