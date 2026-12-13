export const SUPERVISOR_STATUSES = ['Active', 'On Leave', 'Inactive']

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[0-9][0-9\s()-]*$/

export function validateSupervisor(supervisor, existingSupervisors, editingId = null) {
  const errors = {}
  const normalizedId = supervisor.supervisorId.trim().toLocaleLowerCase()
  const normalizedEmail = supervisor.email.trim().toLocaleLowerCase()

  if (!supervisor.supervisorId.trim()) {
    errors.supervisorId = 'Supervisor ID is required.'
  } else if (
    existingSupervisors.some(
      (existing) =>
        existing.id !== editingId &&
        existing.supervisorId.trim().toLocaleLowerCase() === normalizedId,
    )
  ) {
    errors.supervisorId = 'A supervisor with this Supervisor ID already exists.'
  }

  if (!supervisor.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  }

  if (!supervisor.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(supervisor.email.trim())) {
    errors.email = 'Enter a valid email address.'
  } else if (
    existingSupervisors.some(
      (existing) =>
        existing.id !== editingId &&
        existing.email.trim().toLocaleLowerCase() === normalizedEmail,
    )
  ) {
    errors.email = 'A supervisor with this email address already exists.'
  }

  if (!supervisor.department.trim()) {
    errors.department = 'Department is required.'
  }
  if (!supervisor.designation.trim()) {
    errors.designation = 'Designation is required.'
  }
  if (!supervisor.specialization.trim()) {
    errors.specialization = 'Specialization is required.'
  }

  const contactNumber = supervisor.contactNumber.trim()
  const digitCount = contactNumber.replace(/\D/g, '').length
  if (!contactNumber) {
    errors.contactNumber = 'Contact number is required.'
  } else if (!phonePattern.test(contactNumber) || digitCount < 7 || digitCount > 15) {
    errors.contactNumber = 'Enter a valid contact number with 7 to 15 digits.'
  }

  if (!SUPERVISOR_STATUSES.includes(supervisor.status)) {
    errors.status = 'Select a supervisor status.'
  }

  return errors
}
