import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import { getStudents } from '../../students/services/studentsService.js'
import { getSupervisors } from '../../supervisors/services/supervisorsService.js'
import DeleteReviewConfirmation from '../components/DeleteReviewConfirmation.jsx'
import ReviewDetails from '../components/ReviewDetails.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import ReviewTable from '../components/ReviewTable.jsx'
import {
  addReview,
  deleteReview,
  getCommitteeMembers,
  getReviews,
  updateReview,
} from '../services/reviewsService.js'
import { REVIEW_STATUSES, REVIEW_TYPES } from '../validation/reviewValidation.js'
import './reviews.css'

function ReviewsPage() {
  const [reviews, setReviews] = useState(() => getReviews())
  const [students, setStudents] = useState(() => getStudents())
  const [supervisors, setSupervisors] = useState(() => getSupervisors())
  const [committeeMembers, setCommitteeMembers] = useState(() => getCommitteeMembers())
  const [searchQuery, setSearchQuery] = useState('')
  const [programmeFilter, setProgrammeFilter] = useState('')
  const [reviewTypeFilter, setReviewTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formState, setFormState] = useState(null)
  const [viewedReview, setViewedReview] = useState(null)
  const [deletingReview, setDeletingReview] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [pageMessage, setPageMessage] = useState('')
  const [pageError, setPageError] = useState('')

  const studentsById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  )
  const supervisorsById = useMemo(
    () => new Map(supervisors.map((supervisor) => [supervisor.id, supervisor])),
    [supervisors],
  )
  const enrichedReviews = useMemo(
    () => reviews.map((review) => {
      const student = studentsById.get(review.studentId) || null
      return {
        ...review,
        student,
        supervisor: student ? supervisorsById.get(student.supervisorId) || null : null,
      }
    }),
    [reviews, studentsById, supervisorsById],
  )
  const programmes = useMemo(
    () => [...new Set(students.map((student) => student.program || student.programme).filter(Boolean))]
      .sort(),
    [students],
  )
  const reviewTypes = useMemo(
    () => [...new Set([...REVIEW_TYPES, ...reviews.map((review) => review.reviewType).filter(Boolean)])],
    [reviews],
  )
  const reviewStatuses = useMemo(
    () => [...new Set([...REVIEW_STATUSES, ...reviews.map((review) => review.status).filter(Boolean)])],
    [reviews],
  )
  const filteredReviews = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()

    return enrichedReviews.filter((review) => {
      const matchesSearch = [
        review.reviewId,
        review.student?.fullName || review.studentSnapshot?.fullName || '',
        review.student?.studentId || review.studentSnapshot?.studentId || '',
        review.student?.program || review.student?.programme || '',
        review.supervisor?.fullName || review.supervisor?.name || '',
        review.reviewType,
        review.venue,
        review.status,
      ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
      const programme = review.student?.program || review.student?.programme || ''

      return (
        matchesSearch &&
        (!programmeFilter || programme === programmeFilter) &&
        (!reviewTypeFilter || review.reviewType === reviewTypeFilter) &&
        (!statusFilter || review.status === statusFilter)
      )
    })
  }, [enrichedReviews, programmeFilter, reviewTypeFilter, searchQuery, statusFilter])

  const hasActiveFilters = Boolean(
    searchQuery || programmeFilter || reviewTypeFilter || statusFilter,
  )

  function clearFeedback() {
    setPageMessage('')
    setPageError('')
  }

  function refreshRecords() {
    setReviews(getReviews())
    setStudents(getStudents())
    setSupervisors(getSupervisors())
    setCommitteeMembers(getCommitteeMembers())
  }

  function handleSave(reviewData) {
    clearFeedback()
    setSaveError('')

    try {
      if (formState.mode === 'edit') {
        updateReview(formState.review.id, reviewData)
        setPageMessage('Review schedule updated successfully.')
      } else {
        addReview(reviewData)
        setPageMessage('Review scheduled successfully.')
      }

      refreshRecords()
      setFormState(null)
      setViewedReview(null)
    } catch (error) {
      setSaveError(error.message || 'Unable to save this review schedule.')
    }
  }

  function handleDeleteConfirm() {
    clearFeedback()
    try {
      deleteReview(deletingReview.id)
      refreshRecords()
      setPageMessage('Review schedule deleted successfully.')
      setDeletingReview(null)
    } catch (error) {
      setPageError(error.message || 'Unable to delete this review schedule.')
      setDeletingReview(null)
    }
  }

  function startAddReview() {
    clearFeedback()
    setSaveError('')
    setViewedReview(null)
    setFormState({ mode: 'add', review: null })
  }

  function startEditReview(review) {
    clearFeedback()
    setSaveError('')
    setViewedReview(null)
    setFormState({ mode: 'edit', review })
  }

  function handleViewReview(review) {
    clearFeedback()
    setFormState(null)
    setViewedReview(review)
  }

  function clearFilters() {
    setSearchQuery('')
    setProgrammeFilter('')
    setReviewTypeFilter('')
    setStatusFilter('')
  }

  const detailsReview = viewedReview
    ? enrichedReviews.find((review) => review.id === viewedReview.id) || viewedReview
    : null

  return (
    <DashboardLayout showDashboardActions={false} title="Reviews">
      <section aria-labelledby="reviews-heading" className="reviews-page">
        <header className="reviews-page-heading">
          <div>
            <h2 id="reviews-heading">Review Scheduling</h2>
            <p>Schedule postgraduate reviews and manage assigned committee members.</p>
          </div>
          <button className="primary-button" onClick={startAddReview} type="button">
            <Plus aria-hidden="true" size={17} />
            Schedule Review
          </button>
        </header>

        {pageMessage ? <p className="review-page-message" role="status">{pageMessage}</p> : null}
        {pageError ? <p className="review-page-error" role="alert">{pageError}</p> : null}

        {detailsReview ? (
          <ReviewDetails
            committeeMembers={committeeMembers}
            onClose={() => setViewedReview(null)}
            review={detailsReview}
            student={studentsById.get(detailsReview.studentId) || null}
            supervisor={
              supervisorsById.get(studentsById.get(detailsReview.studentId)?.supervisorId) || null
            }
          />
        ) : null}

        {formState ? (
          <ReviewForm
            committeeMembers={committeeMembers}
            existingReviews={reviews}
            onCancel={() => {
              setFormState(null)
              setSaveError('')
            }}
            onSave={handleSave}
            review={formState.review}
            saveError={saveError}
            students={students}
          />
        ) : null}

        <section aria-label="Review schedules" className="content-card reviews-list-card">
          <div className="reviews-list-heading">
            <div>
              <h2>Review Schedules</h2>
              <p>{filteredReviews.length} of {reviews.length} review records</p>
            </div>
          </div>

          <div className="review-filters">
            <label className="review-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search reviews"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search reviews, students or supervisors..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <button
                  aria-label="Clear review search"
                  className="review-clear-search"
                  onClick={() => setSearchQuery('')}
                  type="button"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </label>

            <label className="review-filter">
              <span>Programme</span>
              <select
                aria-label="Filter reviews by programme"
                onChange={(event) => setProgrammeFilter(event.target.value)}
                value={programmeFilter}
              >
                <option value="">All programmes</option>
                {programmes.map((programme) => (
                  <option key={programme} value={programme}>{programme}</option>
                ))}
              </select>
            </label>

            <label className="review-filter">
              <span>Review Type</span>
              <select
                aria-label="Filter by review type"
                onChange={(event) => setReviewTypeFilter(event.target.value)}
                value={reviewTypeFilter}
              >
                <option value="">All review types</option>
                {reviewTypes.map((reviewType) => (
                  <option key={reviewType} value={reviewType}>{reviewType}</option>
                ))}
              </select>
            </label>

            <label className="review-filter">
              <span>Status</span>
              <select
                aria-label="Filter reviews by status"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="">All statuses</option>
                {reviewStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>

            <button
              className="secondary-button review-clear-filters"
              disabled={!hasActiveFilters}
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          </div>

          <ReviewTable
            onDelete={(review) => {
              clearFeedback()
              setDeletingReview(review)
            }}
            onEdit={startEditReview}
            onView={handleViewReview}
            reviews={filteredReviews}
          />
        </section>
      </section>

      {deletingReview ? (
        <DeleteReviewConfirmation
          onCancel={() => setDeletingReview(null)}
          onConfirm={handleDeleteConfirm}
          review={deletingReview}
        />
      ) : null}
    </DashboardLayout>
  )
}

export default ReviewsPage
