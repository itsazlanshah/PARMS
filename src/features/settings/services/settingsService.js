import {
  readStoredData,
  STORAGE_KEYS,
  writeStoredValue,
} from '../../../services/storageService.js'
import { USER_ROLES } from '../../../utils/permissions.js'
import { validateSettings } from '../validation/settingsValidation.js'

export function getDefaultSettings() {
  const now = new Date()
  const year = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1

  return {
    systemName: 'PARMS',
    institutionName: 'Bahria University',
    academicYear: `${year}-${year + 1}`,
    defaultReviewDuration: 60,
    reviewRemindersEnabled: true,
    reviewReminderDays: 7,
  }
}

function requireAdministrator(user) {
  if (user?.role !== USER_ROLES.ADMINISTRATOR) {
    throw new Error('Only Administrators can manage system settings.')
  }
}

function normalizeSettings(settings) {
  return {
    systemName: settings.systemName.trim(),
    institutionName: settings.institutionName.trim(),
    academicYear: settings.academicYear.trim(),
    defaultReviewDuration: Number(settings.defaultReviewDuration),
    reviewRemindersEnabled: settings.reviewRemindersEnabled,
    reviewReminderDays: Number(settings.reviewReminderDays),
  }
}

export function getSettings(user) {
  requireAdministrator(user)
  const stored = readStoredData(STORAGE_KEYS.SETTINGS)

  if (stored.status === 'missing') {
    return getDefaultSettings()
  }

  if (stored.status !== 'valid' || !stored.value || Array.isArray(stored.value)) {
    throw new Error('Saved settings could not be read. Reset to defaults or try again.')
  }

  const errors = validateSettings(stored.value)
  if (Object.keys(errors).length > 0) {
    throw new Error('Saved settings are invalid. Reset to defaults before saving changes.')
  }

  return normalizeSettings(stored.value)
}

export function saveSettings(user, settings) {
  requireAdministrator(user)
  const errors = validateSettings(settings)
  if (Object.keys(errors).length > 0) {
    throw new Error('Please correct the settings form before saving.')
  }

  const normalized = normalizeSettings(settings)
  writeStoredValue(STORAGE_KEYS.SETTINGS, normalized)
  return normalized
}

export function resetSettings(user) {
  requireAdministrator(user)
  const defaults = getDefaultSettings()
  writeStoredValue(STORAGE_KEYS.SETTINGS, defaults)
  return defaults
}
