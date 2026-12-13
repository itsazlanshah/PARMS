export const STUDENT_PROGRAMMES = ['Ph.D.', 'MS/MPhil']
export const STUDENT_STATUSES = ['Active', 'On Leave', 'Completed', 'Withdrawn']

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateStudent(student, existingStudents, editingId = null) {
  const errors = {}
  const normalizedStudentId = student.studentId.trim().toLocaleLowerCase()

  if (!student.studentId.trim()) {
    errors.studentId = 'Student ID is required.'
  } else if (
    existingStudents.some(
      (existing) =>
        existing.id !== editingId &&
        existing.studentId.trim().toLocaleLowerCase() === normalizedStudentId,
    )
  ) {
    errors.studentId = 'A student with this Student ID already exists.'
  }

  if (!student.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  }

  if (!student.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(student.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!STUDENT_PROGRAMMES.includes(student.programme)) {
    errors.programme = 'Select a programme.'
  }

  if (!student.department.trim()) {
    errors.department = 'Department is required.'
  }

  if (!student.supervisorId) {
    errors.supervisorId = 'Select a supervisor.'
  }

  if (!student.admissionDate) {
    errors.admissionDate = 'Admission date is required.'
  } else if (Number.isNaN(Date.parse(`${student.admissionDate}T00:00:00`))) {
    errors.admissionDate = 'Enter a valid admission date.'
  }

  if (!STUDENT_STATUSES.includes(student.status)) {
    errors.status = 'Select a student status.'
  }

  return errors
}
