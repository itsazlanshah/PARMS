import { DEMO_DATA } from '../data/demoData.js'

export const STORAGE_KEYS = {
  USERS: 'parms_users',
  STUDENTS: 'parms_students',
  SUPERVISORS: 'parms_supervisors',
  REVIEWS: 'parms_reviews',
  FEEDBACK: 'parms_feedback',
  OUTCOMES: 'parms_outcomes',
  SESSION: 'parms_session',
  SETTINGS: 'parms_settings',
}

const seedEntries = [
  [STORAGE_KEYS.USERS, DEMO_DATA.users],
  [STORAGE_KEYS.STUDENTS, DEMO_DATA.students],
  [STORAGE_KEYS.SUPERVISORS, DEMO_DATA.supervisors],
  [STORAGE_KEYS.REVIEWS, DEMO_DATA.reviews],
  [STORAGE_KEYS.FEEDBACK, DEMO_DATA.feedback],
  [STORAGE_KEYS.OUTCOMES, []],
]

export function readStoredData(key) {
  if (typeof window === 'undefined') {
    return { status: 'unavailable', value: null }
  }

  try {
    const storedValue = window.localStorage.getItem(key)
    if (storedValue === null) {
      return { status: 'missing', value: null }
    }

    try {
      return { status: 'valid', value: JSON.parse(storedValue) }
    } catch (error) {
      console.error(`Stored data for "${key}" is not valid JSON.`, error)
      return { status: 'invalid', value: null }
    }
  } catch (error) {
    console.error(`Unable to read local storage key "${key}".`, error)
    return { status: 'unavailable', value: null }
  }
}

export function readStoredValue(key, fallbackValue = null) {
  const result = readStoredData(key)
  return result.status === 'valid' ? result.value : fallbackValue
}

export function writeStoredValue(key, value) {
  if (typeof window === 'undefined') {
    throw new Error('Local storage is unavailable outside a browser.')
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    if (typeof window.dispatchEvent === 'function' && typeof window.CustomEvent === 'function') {
      window.dispatchEvent(
        new window.CustomEvent('parms:dashboard-data-change', { detail: { key } }),
      )
    }
  } catch (error) {
    console.error(`Unable to write local storage key "${key}".`, error)
    throw error
  }
}

export function removeStoredValue(key) {
  if (typeof window === 'undefined') {
    throw new Error('Local storage is unavailable outside a browser.')
  }

  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.error(`Unable to remove local storage key "${key}".`, error)
    throw error
  }
}

export function initializeDemoStorage() {
  for (const [key, seedData] of seedEntries) {
    const result = readStoredData(key)

    if (result.status === 'missing') {
      try {
        writeStoredValue(key, seedData)
      } catch (error) {
        console.error(`Unable to seed demo data for "${key}".`, error)
      }
      continue
    }

    if (result.status === 'valid' && !Array.isArray(result.value)) {
      console.error(`Stored data for "${key}" must be an array; existing data was not replaced.`)
    }
  }
}
