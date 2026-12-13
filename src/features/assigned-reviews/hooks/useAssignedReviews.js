import { useEffect, useState } from 'react'
import { STORAGE_KEYS } from '../../../services/storageService.js'
import { getAssignedReviews } from '../services/assignedReviewsService.js'

const refreshKeys = new Set([
  STORAGE_KEYS.REVIEWS,
  STORAGE_KEYS.STUDENTS,
  STORAGE_KEYS.SUPERVISORS,
  STORAGE_KEYS.USERS,
])

function useAssignedReviews(user) {
  const [reviews, setReviews] = useState(() => getAssignedReviews(user))
  const [error, setError] = useState('')

  useEffect(() => {
    function refreshReviews(event) {
      if (event.key !== null && !refreshKeys.has(event.key)) {
        return
      }

      try {
        setReviews(getAssignedReviews(user))
        setError('')
      } catch (refreshError) {
        setError(refreshError.message || 'Unable to refresh assigned reviews.')
      }
    }

    window.addEventListener('storage', refreshReviews)
    return () => window.removeEventListener('storage', refreshReviews)
  }, [user])

  return { error, reviews }
}

export default useAssignedReviews
