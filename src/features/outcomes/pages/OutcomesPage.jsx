import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth.js'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import DeleteOutcomeConfirmation from '../components/DeleteOutcomeConfirmation.jsx'
import OutcomeDetails from '../components/OutcomeDetails.jsx'
import OutcomeForm from '../components/OutcomeForm.jsx'
import OutcomeTable from '../components/OutcomeTable.jsx'
import {
  createOutcome,
  deleteOutcome,
  getOutcomeOverview,
  updateOutcome,
} from '../services/outcomesService.js'
import './outcomes.css'

function readOutcomeRows(user) {
  try {
    return { rows: getOutcomeOverview(user), error: '' }
  } catch (error) {
    return {
      rows: [],
      error: error.message || 'Unable to load review outcomes.',
    }
  }
}

function OutcomesPage() {
  const { user } = useAuth()
  const [initialData] = useState(() => readOutcomeRows(user))
  const [rows, setRows] = useState(initialData.rows)
  const [pageError, setPageError] = useState(initialData.error)
  const [pageMessage, setPageMessage] = useState('')
  const [saveError, setSaveError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [programmeFilter, setProgrammeFilter] = useState('')
  const [reviewTypeFilter, setReviewTypeFilter] = useState('')
  const [outcomeFilter, setOutcomeFilter] = useState('')
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState('')
  const [formState, setFormState] = useState(null)
  const [viewedReviewId, setViewedReviewId] = useState(null)
  const [deletingRow, setDeletingRow] = useState(null)

  const programmes = useMemo(
    () => [...new Set(rows.map((row) => row.review.student?.program || row.review.student?.programme)
      .filter(Boolean))].sort(),
    [rows],
  )
  const reviewTypes = useMemo(
    () => [...new Set(rows.map((row) => row.review.reviewType).filter(Boolean))].sort(),
    [rows],
  )
  const outcomes = useMemo(
    () => [...new Set(rows.map((row) => row.finalOutcome || 'Not recorded'))].sort(),
    [rows],
  )
  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()

    return rows.filter((row) => {
      const studentName = row.review.student?.fullName || ''
      const studentId = row.review.student?.studentId || ''
      const programme = row.review.student?.program || row.review.student?.programme || ''

      return (
        (studentName.toLocaleLowerCase().includes(query) ||
          studentId.toLocaleLowerCase().includes(query)) &&
        (!programmeFilter || programme === programmeFilter) &&
        (!reviewTypeFilter || row.review.reviewType === reviewTypeFilter) &&
        (!outcomeFilter || (row.finalOutcome || 'Not recorded') === outcomeFilter) &&
        (!feedbackStatusFilter || row.feedbackStatus === feedbackStatusFilter)
      )
    })
  }, [feedbackStatusFilter, outcomeFilter, programmeFilter, reviewTypeFilter, rows, searchQuery])

  const hasActiveFilters = Boolean(
    searchQuery || programmeFilter || reviewTypeFilter || outcomeFilter || feedbackStatusFilter,
  )
  const viewedRow = viewedReviewId
    ? rows.find((row) => row.review.id === viewedReviewId) || null
    : null

  function refreshRows() {
    const result = readOutcomeRows(user)
    setRows(result.rows)
    setPageError(result.error)
    return !result.error
  }

  function clearMessages() {
    setPageError('')
    setPageMessage('')
    setSaveError('')
  }

  function startCreate(selectedReviewId = '') {
    clearMessages()
    setViewedReviewId(null)
    setFormState({ outcome: null, selectedReviewId })
  }

  function startEdit(row) {
    clearMessages()
    setViewedReviewId(null)
    setFormState({
      outcome: row.outcome,
      selectedReviewId: row.review.id,
    })
  }

  function handleSave(outcomeData) {
    clearMessages()
    try {
      const savedOutcome = formState.outcome
        ? updateOutcome(user, formState.outcome.id, outcomeData)
        : createOutcome(user, outcomeData)
      setFormState(null)
      setViewedReviewId(savedOutcome.reviewId)
      if (refreshRows()) {
        setPageMessage(formState.outcome
          ? 'Review outcome updated successfully.'
          : 'Review outcome recorded successfully.')
      }
    } catch (error) {
      setSaveError(error.message || 'Unable to save this review outcome.')
    }
  }

  function handleDelete() {
    clearMessages()
    try {
      deleteOutcome(user, deletingRow.outcome.id)
      setDeletingRow(null)
      setViewedReviewId(null)
      if (refreshRows()) {
        setPageMessage('Review outcome deleted and archived successfully.')
      }
    } catch (error) {
      setDeletingRow(null)
      setPageError(error.message || 'Unable to delete this review outcome.')
    }
  }

  function clearFilters() {
    setSearchQuery('')
    setProgrammeFilter('')
    setReviewTypeFilter('')
    setOutcomeFilter('')
    setFeedbackStatusFilter('')
  }

  const selectedOutcomeRecords = rows.map((row) => row.outcome).filter(Boolean)

  return (
    <DashboardLayout showDashboardActions={false} title="Review Outcomes">
      <section aria-labelledby="outcomes-heading" className="outcomes-page">
        <header className="outcomes-page-heading">
          <div>
            <h2 id="outcomes-heading">Review Outcomes</h2>
            <p>Record and manage committee review decisions and required follow-up.</p>
          </div>
          <button className="primary-button" onClick={() => startCreate()} type="button">
            <Plus aria-hidden="true" size={17} />
            Record Outcome
          </button>
        </header>

        {pageMessage ? <p className="outcome-page-message" role="status">{pageMessage}</p> : null}
        {pageError ? <p className="outcome-page-error" role="alert">{pageError}</p> : null}

        {viewedRow ? (
          <OutcomeDetails onClose={() => setViewedReviewId(null)} row={viewedRow} />
        ) : null}

        {formState ? (
          <OutcomeForm
            existingOutcomes={selectedOutcomeRecords}
            onCancel={() => {
              setFormState(null)
              setSaveError('')
            }}
            onSave={handleSave}
            outcome={formState.outcome}
            outcomeRows={rows}
            saveError={saveError}
            selectedReviewId={formState.selectedReviewId}
          />
        ) : null}

        <section aria-label="Review outcome records" className="content-card outcomes-list-card">
          <div className="outcomes-list-heading">
            <div>
              <h2>Outcome Records</h2>
              <p>{filteredRows.length} of {rows.length} review records</p>
            </div>
          </div>

          <div className="outcome-filters">
            <label className="outcome-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search outcome students"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by student name or ID..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <button
                  aria-label="Clear outcome search"
                  className="outcome-clear-search"
                  onClick={() => setSearchQuery('')}
                  type="button"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </label>

            <label className="outcome-filter">
              <span>Programme</span>
              <select
                aria-label="Filter outcomes by programme"
                onChange={(event) => setProgrammeFilter(event.target.value)}
                value={programmeFilter}
              >
                <option value="">All programmes</option>
                {programmes.map((programme) => (
                  <option key={programme} value={programme}>{programme}</option>
                ))}
              </select>
            </label>

            <label className="outcome-filter">
              <span>Review Type</span>
              <select
                aria-label="Filter outcomes by review type"
                onChange={(event) => setReviewTypeFilter(event.target.value)}
                value={reviewTypeFilter}
              >
                <option value="">All review types</option>
                {reviewTypes.map((reviewType) => (
                  <option key={reviewType} value={reviewType}>{reviewType}</option>
                ))}
              </select>
            </label>

            <label className="outcome-filter">
              <span>Final Outcome</span>
              <select
                aria-label="Filter outcomes by decision"
                onChange={(event) => setOutcomeFilter(event.target.value)}
                value={outcomeFilter}
              >
                <option value="">All outcomes</option>
                {outcomes.map((outcome) => (
                  <option key={outcome} value={outcome}>{outcome}</option>
                ))}
              </select>
            </label>

            <label className="outcome-filter">
              <span>Feedback Status</span>
              <select
                aria-label="Filter outcomes by feedback status"
                onChange={(event) => setFeedbackStatusFilter(event.target.value)}
                value={feedbackStatusFilter}
              >
                <option value="">All feedback statuses</option>
                <option value="Complete">Complete</option>
                <option value="Pending">Pending</option>
                <option value="No committee assigned">No committee assigned</option>
              </select>
            </label>

            <button
              className="secondary-button outcome-clear-filters"
              disabled={!hasActiveFilters}
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          </div>

          <OutcomeTable
            onDelete={setDeletingRow}
            onEdit={startEdit}
            onRecord={(row) => startCreate(row.review.id)}
            onView={(row) => setViewedReviewId(row.review.id)}
            rows={filteredRows}
          />
        </section>
      </section>

      {deletingRow ? (
        <DeleteOutcomeConfirmation
          onCancel={() => setDeletingRow(null)}
          onConfirm={handleDelete}
          row={deletingRow}
        />
      ) : null}
    </DashboardLayout>
  )
}

export default OutcomesPage
