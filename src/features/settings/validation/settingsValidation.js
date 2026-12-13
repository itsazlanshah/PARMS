export function validateSettings(settings) {
  const errors = {}
  const systemName = typeof settings.systemName === 'string' ? settings.systemName.trim() : ''
  const institutionName = typeof settings.institutionName === 'string'
    ? settings.institutionName.trim()
    : ''
  const academicYear = typeof settings.academicYear === 'string'
    ? settings.academicYear.trim()
    : ''
  const duration = Number(settings.defaultReviewDuration)
  const reminderDays = Number(settings.reviewReminderDays)

  if (!systemName) {
    errors.systemName = 'System name is required.'
  } else if (systemName.length > 80) {
    errors.systemName = 'System name must be 80 characters or fewer.'
  }

  if (!institutionName) {
    errors.institutionName = 'Institution name is required.'
  } else if (institutionName.length > 120) {
    errors.institutionName = 'Institution name must be 120 characters or fewer.'
  }

  const academicYearMatch = /^(\d{4})-(\d{4})$/.exec(academicYear)
  if (!academicYearMatch || Number(academicYearMatch[2]) !== Number(academicYearMatch[1]) + 1) {
    errors.academicYear = 'Enter an academic year in YYYY-YYYY format, such as 2026-2027.'
  }

  if (!Number.isInteger(duration) || duration < 15 || duration > 480) {
    errors.defaultReviewDuration = 'Review duration must be a whole number from 15 to 480 minutes.'
  }

  if (!Number.isInteger(reminderDays) || reminderDays < 1 || reminderDays > 90) {
    errors.reviewReminderDays = 'Reminder days must be a whole number from 1 to 90.'
  }

  if (typeof settings.reviewRemindersEnabled !== 'boolean') {
    errors.reviewRemindersEnabled = 'Choose whether review reminders are enabled.'
  }

  return errors
}
