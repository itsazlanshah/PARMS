import { useState } from 'react'
import { useSearchParams } from 'react-router'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import FeedbackDetails from '../components/FeedbackDetails.jsx'
import FeedbackForm from '../components/FeedbackForm.jsx'
import CommitteeFeedbackTable from '../components/CommitteeFeedbackTable.jsx'
import useCommitteeFeedback from '../hooks/useCommitteeFeedback.js'
import { saveCommitteeFeedback } from '../services/feedbackService.js'

function CommitteeFeedbackPage({ user }) {
  const { entries, error, refresh } = useCommitteeFeedback(user)
  const [searchParams, setSearchParams] = useSearchParams()
  const [saveError, setSaveError] = useState('')
  const selectedReviewId = searchParams.get('reviewId')
  const editRequested = searchParams.get('edit') === '1'
  const selectedEntry = entries.find(
    (entry) =>
      entry.review.id === selectedReviewId ||
      entry.review.reviewId === selectedReviewId,
  )
  const showForm = selectedEntry && (!selectedEntry.feedback || editRequested)

  function handleSave(feedbackData) {
    setSaveError('')
    try {
      saveCommitteeFeedback(user, selectedEntry.review.id, feedbackData)
      refresh()
      setSearchParams({ reviewId: selectedEntry.review.id })
    } catch (saveErrorValue) {
      setSaveError(saveErrorValue.message || 'Unable to save feedback.')
    }
  }

  function cancelFeedback() {
    setSaveError('')
    if (selectedEntry?.feedback) {
      setSearchParams({ reviewId: selectedEntry.review.id })
    } else {
      setSearchParams({})
    }
  }

  function startEditing() {
    if (selectedEntry) {
      setSearchParams({ reviewId: selectedEntry.review.id, edit: '1' })
    }
  }

  return (
    <DashboardLayout showDashboardActions={false} title="Feedback">
      <section aria-labelledby="committee-feedback-heading" className="feedback-page">
        <header className="feedback-page-heading">
          <div>
            <h2 id="committee-feedback-heading">My Committee Feedback</h2>
            <p>Submit and manage your own feedback for assigned reviews.</p>
          </div>
        </header>

        {error ? <p className="feedback-page-error" role="alert">{error}</p> : null}
        {selectedReviewId && !selectedEntry ? (
          <p className="feedback-page-error" role="alert">
            This review is not assigned to your account. Feedback is available only for your assigned reviews.
          </p>
        ) : null}

        {selectedEntry && showForm ? (
          <FeedbackForm
            member={user}
            onCancel={cancelFeedback}
            onSave={handleSave}
            review={selectedEntry.review}
            saveError={saveError}
            submittedFeedback={selectedEntry.feedback}
          />
        ) : null}

        {selectedEntry?.feedback && !editRequested ? (
          <FeedbackDetails
            committeeMemberName={user.name}
            feedback={selectedEntry.feedback}
            onEdit={startEditing}
            onClose={cancelFeedback}
            review={selectedEntry.review}
            student={selectedEntry.review.student}
          />
        ) : null}

        <section aria-label="My feedback records" className="content-card feedback-list-card">
          <div className="feedback-list-heading">
            <div>
              <h2>Assigned Review Feedback</h2>
              <p>{entries.filter((entry) => entry.feedback).length} submitted of {entries.length} assigned reviews</p>
            </div>
          </div>
          <CommitteeFeedbackTable entries={entries} />
        </section>
      </section>
    </DashboardLayout>
  )
}

export default CommitteeFeedbackPage
