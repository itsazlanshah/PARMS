import { useCallback, useEffect, useState } from 'react'
import { STORAGE_KEYS } from '../../../services/storageService.js'
import { getCommitteeFeedbackOverview } from '../services/feedbackService.js'

const refreshKeys = new Set([
  STORAGE_KEYS.FEEDBACK,
  STORAGE_KEYS.REVIEWS,
  STORAGE_KEYS.STUDENTS,
  STORAGE_KEYS.SUPERVISORS,
  STORAGE_KEYS.USERS,
])

function useCommitteeFeedback(user) {
  const [entries, setEntries] = useState(() => getCommitteeFeedbackOverview(user))
  const [error, setError] = useState('')

  const refresh = useCallback(() => {
    try {
      setEntries(getCommitteeFeedbackOverview(user))
      setError('')
    } catch (refreshError) {
      setError(refreshError.message || 'Unable to refresh committee feedback.')
    }
  }, [user])

  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === null || refreshKeys.has(event.key)) {
        refresh()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [refresh])

  return { entries, error, refresh }
}

export default useCommitteeFeedback
