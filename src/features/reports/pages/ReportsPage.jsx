import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth.js'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import ReportFilters from '../components/ReportFilters.jsx'
import ReportMetrics from '../components/ReportMetrics.jsx'
import ReportTable from '../components/ReportTable.jsx'
import ReportTabs from '../components/ReportTabs.jsx'
import { createCsvContent, downloadCsv } from '../services/csvExport.js'
import { calculateReports, getReportSource } from '../services/reportsService.js'
import '../styles/reports.css'

const initialFilters = {
  dateFrom: '',
  dateTo: '',
  programme: '',
  reviewType: '',
  reviewStatus: '',
  finalOutcome: '',
}

const columnsByTab = {
  'review-summary': [
    { key: 'label', label: 'Review Type' },
    { key: 'count', label: 'Review Count' },
  ],
  'student-progress': [
    { key: 'studentName', label: 'Student Name' },
    { key: 'studentId', label: 'Student ID' },
    { key: 'programme', label: 'Programme' },
    { key: 'supervisor', label: 'Supervisor' },
    { key: 'totalReviews', label: 'Total Reviews' },
    { key: 'latestReviewStatus', label: 'Latest Review Status' },
    { key: 'latestOutcome', label: 'Latest Recorded Outcome' },
  ],
  'committee-feedback': [
    { key: 'reviewId', label: 'Review ID' },
    { key: 'studentName', label: 'Student Name' },
    { key: 'studentId', label: 'Student ID' },
    { key: 'programme', label: 'Programme' },
    { key: 'reviewType', label: 'Review Type' },
    { key: 'feedbackStatus', label: 'Feedback Status' },
    { key: 'submitted', label: 'Submitted' },
    { key: 'assigned', label: 'Assigned' },
  ],
  'review-outcomes': [
    { key: 'reviewId', label: 'Review ID' },
    { key: 'studentName', label: 'Student Name' },
    { key: 'studentId', label: 'Student ID' },
    { key: 'programme', label: 'Programme' },
    { key: 'reviewType', label: 'Review Type' },
    { key: 'reviewStatus', label: 'Review Status' },
    { key: 'finalDecision', label: 'Final Decision' },
    { key: 'decisionDate', label: 'Decision Date' },
  ],
}

const reportTitles = {
  'review-summary': 'Review Type Breakdown',
  'student-progress': 'Student Progress',
  'committee-feedback': 'Feedback Completion by Review',
  'review-outcomes': 'Recorded Review Outcomes',
}

function readReportSource(user) {
  try {
    return { source: getReportSource(user), error: '' }
  } catch (error) {
    return {
      source: { students: [], supervisors: [], reviewRows: [] },
      error: error.message || 'Unable to load report data.',
    }
  }
}

function ReportsPage() {
  const { user } = useAuth()
  const [initialData] = useState(() => readReportSource(user))
  const [source] = useState(initialData.source)
  const [pageError, setPageError] = useState(initialData.error)
  const [filters, setFilters] = useState(initialFilters)
  const [activeTab, setActiveTab] = useState('review-summary')
  const reportData = useMemo(() => calculateReports(source, filters), [filters, source])

  const options = useMemo(() => ({
    programmes: [...new Set(source.reviewRows
      .map((row) => row.review.student?.program || row.review.student?.programme)
      .filter(Boolean))].sort(),
    reviewTypes: [...new Set(source.reviewRows.map((row) => row.review.reviewType).filter(Boolean))]
      .sort(),
    reviewStatuses: [...new Set(source.reviewRows.map((row) => row.review.status).filter(Boolean))]
      .sort(),
    finalOutcomes: [...new Set(source.reviewRows.map((row) => row.finalOutcome).filter(Boolean))]
      .sort(),
  }), [source])

  const activeRows = {
    'review-summary': reportData.reviewSummary.byType,
    'student-progress': reportData.studentProgress,
    'committee-feedback': reportData.committeeFeedback.byReview,
    'review-outcomes': reportData.reviewOutcomes.records,
  }[activeTab]
  const exportColumns = columnsByTab[activeTab]

  function clearFilters() {
    setFilters(initialFilters)
  }

  function handleExport() {
    setPageError('')
    try {
      const csv = createCsvContent(exportColumns, activeRows)
      const date = new Date().toISOString().slice(0, 10)
      downloadCsv(`parms-${activeTab}-${date}.csv`, csv)
    } catch (error) {
      setPageError(error.message || 'Unable to export report data.')
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <DashboardLayout showDashboardActions={false} title="Reports">
      <section aria-labelledby="reports-heading" className="reports-page">
        <header className="reports-page-heading">
          <div>
            <h2 id="reports-heading">Reports &amp; Analytics</h2>
            <p>Review and export summaries calculated from current PARMS records.</p>
          </div>
          <div className="reports-page-actions">
            <button className="secondary-button report-print-button" onClick={handlePrint} type="button">
              <Printer aria-hidden="true" size={16} />
              Print
            </button>
            <button className="primary-button report-export-button" onClick={handleExport} type="button">
              <Download aria-hidden="true" size={16} />
              Export CSV
            </button>
          </div>
        </header>

        {pageError ? <p className="reports-page-error" role="alert">{pageError}</p> : null}

        <ReportFilters filters={filters} onChange={setFilters} onClear={clearFilters} options={options} />
        <ReportTabs activeTab={activeTab} onChange={setActiveTab} />

        <section
          aria-labelledby={`${activeTab}-tab`}
          className="reports-tab-panel content-card"
          id={`${activeTab}-panel`}
          role="tabpanel"
        >
          {activeTab === 'review-summary' ? (
            <>
              <ReportMetrics
                label="Review summary statistics"
                metrics={[
                  { label: 'Total Reviews', value: reportData.reviewSummary.total },
                  { label: 'Scheduled', value: reportData.reviewSummary.scheduled },
                  { label: 'Completed', value: reportData.reviewSummary.completed },
                  { label: 'Cancelled', value: reportData.reviewSummary.cancelled },
                ]}
              />
              <h3 className="report-subheading">{reportTitles[activeTab]}</h3>
              <ReportTable
                columns={columnsByTab[activeTab]}
                label="Review type breakdown"
                rows={reportData.reviewSummary.byType}
              />
            </>
          ) : null}

          {activeTab === 'student-progress' ? (
            <>
              <ReportMetrics
                label="Student progress statistics"
                metrics={[
                  { label: 'Students in Report', value: reportData.studentProgress.length },
                  {
                    label: 'Matching Reviews',
                    value: reportData.studentProgress.reduce((sum, student) => sum + student.totalReviews, 0),
                  },
                ]}
              />
              <h3 className="report-subheading">{reportTitles[activeTab]}</h3>
              <ReportTable
                columns={columnsByTab[activeTab]}
                label="Student progress report"
                rows={reportData.studentProgress}
              />
            </>
          ) : null}

          {activeTab === 'committee-feedback' ? (
            <>
              <ReportMetrics
                label="Committee feedback statistics"
                metrics={[
                  { label: 'Total Feedback Submissions', value: reportData.committeeFeedback.totalFeedbackSubmissions },
                  { label: 'Submitted Assigned Feedback', value: reportData.committeeFeedback.submittedFeedback },
                  { label: 'Pending Assigned Feedback', value: reportData.committeeFeedback.pendingFeedback },
                ]}
              />
              <h3 className="report-subheading">{reportTitles[activeTab]}</h3>
              <p className="report-definition-note">
                Submission totals count stored feedback records. Submitted and pending totals count
                assigned committee-member slots for the filtered reviews.
              </p>
              <ReportTable
                columns={columnsByTab[activeTab]}
                label="Committee feedback completion report"
                rows={reportData.committeeFeedback.byReview}
              />
            </>
          ) : null}

          {activeTab === 'review-outcomes' ? (
            <>
              <ReportMetrics
                label="Review outcome statistics"
                metrics={[
                  { label: 'Total Recorded Outcomes', value: reportData.reviewOutcomes.totalRecordedOutcomes },
                ]}
              />
              <h3 className="report-subheading">Decision Breakdown</h3>
              <ReportTable
                columns={[
                  { key: 'label', label: 'Final Decision' },
                  { key: 'count', label: 'Outcome Count' },
                ]}
                label="Review outcome decision breakdown"
                rows={reportData.reviewOutcomes.byDecision}
              />
              <h3 className="report-subheading">{reportTitles[activeTab]}</h3>
              <ReportTable
                columns={columnsByTab[activeTab]}
                label="Review outcomes report"
                rows={reportData.reviewOutcomes.records}
              />
            </>
          ) : null}

          <p className="report-filtered-count">
            Based on {reportData.filteredReviews.length} review
            {reportData.filteredReviews.length === 1 ? '' : 's'} matching the selected filters.
          </p>
        </section>
      </section>
    </DashboardLayout>
  )
}

export default ReportsPage
