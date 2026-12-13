const reportTabs = [
  { id: 'review-summary', label: 'Review Summary' },
  { id: 'student-progress', label: 'Student Progress' },
  { id: 'committee-feedback', label: 'Committee Feedback' },
  { id: 'review-outcomes', label: 'Review Outcomes' },
]

function ReportTabs({ activeTab, onChange }) {
  return (
    <div aria-label="Report categories" className="report-tabs" role="tablist">
      {reportTabs.map((tab) => (
        <button
          aria-controls={`${tab.id}-panel`}
          aria-selected={activeTab === tab.id}
          className={`report-tab${activeTab === tab.id ? ' is-active' : ''}`}
          id={`${tab.id}-tab`}
          key={tab.id}
          onClick={() => onChange(tab.id)}
          role="tab"
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export default ReportTabs
