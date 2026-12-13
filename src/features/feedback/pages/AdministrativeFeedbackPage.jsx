import { useEffect, useState } from 'react'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import { STORAGE_KEYS } from '../../../services/storageService.js'
import AdministrativeFeedbackTable from '../components/AdministrativeFeedbackTable.jsx'
import FeedbackDetails from '../components/FeedbackDetails.jsx'
import { getAdministrativeFeedback } from '../services/feedbackService.js'

function AdministrativeFeedbackPage({ user }) {
  const [feedbackEntries, setFeedbackEntries] = useState(() => getAdministrativeFeedback(user))
  const [viewedFeedbackId, setViewedFeedbackId] = useState(null)
  const [pageError, setPageError] = useState('')

  useEffect(() => {
    function refreshFeedback(event) {
      if (
        event.key !== null &&
        ![STORAGE_KEYS.FEEDBACK, STORAGE_KEYS.REVIEWS, STORAGE_KEYS.STUDENTS, STORAGE_KEYS.USERS]
          .includes(event.key)
      ) {
        return
      }

      try {
        setFeedbackEntries(getAdministrativeFeedback(user))
        setPageError('')
      } catch (error) {
        setPageError(error.message || 'Unable to refresh submitted feedback.')
      }
    }

    window.addEventListener('storage', refreshFeedback)
    return () => window.removeEventListener('storage', refreshFeedback)
  }, [user])

  const viewedFeedback = feedbackEntries.find((entry) => entry.id === viewedFeedbackId)

  return (
    <DashboardLayout showDashboardActions={false} title="Feedback">
      <section aria-labelledby="administrative-feedback-heading" className="feedback-page">
        <header className="feedback-page-heading">
          <div>
            <h2 id="administrative-feedback-heading">Committee Feedback</h2>
            <p>Read-only submissions from Committee Members. Administrators cannot submit on their behalf.</p>
          </div>
        </header>

        {pageError ? <p className="feedback-page-error" role="alert">{pageError}</p> : null}
        {viewedFeedback ? (
          <FeedbackDetails
            committeeMemberName={viewedFeedback.committeeMemberName}
            feedback={viewedFeedback}
            onClose={() => setViewedFeedbackId(null)}
            review={
              viewedFeedback.review
                ? { ...viewedFeedback.review, student: viewedFeedback.student }
                : null
            }
            student={viewedFeedback.student}
          />
        ) : null}

        <section aria-label="Submitted committee feedback" className="content-card feedback-list-card">
          <div className="feedback-list-heading">
            <div>
              <h2>Submitted Feedback</h2>
              <p>{feedbackEntries.length} feedback records</p>
            </div>
          </div>
          <AdministrativeFeedbackTable
            feedbackEntries={feedbackEntries}
            onView={setViewedFeedbackId}
          />
        </section>
      </section>
    </DashboardLayout>
  )
}

export default AdministrativeFeedbackPage
