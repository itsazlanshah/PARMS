function ReportFilters({ filters, onChange, onClear, options }) {
  const hasFilters = Object.values(filters).some(Boolean)

  function updateField(event) {
    const { name, value } = event.target
    onChange((current) => ({ ...current, [name]: value }))
  }

  return (
    <section aria-label="Report filters" className="reports-filters-card content-card">
      <div className="reports-filter-heading">
        <div>
          <h2>Filters</h2>
          <p>Date range applies to scheduled review dates across all report categories.</p>
        </div>
      </div>

      <div className="reports-filters">
        <label className="report-filter">
          <span>From date</span>
          <input
            aria-label="Filter reports from date"
            max={filters.dateTo || undefined}
            name="dateFrom"
            onChange={updateField}
            type="date"
            value={filters.dateFrom}
          />
        </label>

        <label className="report-filter">
          <span>To date</span>
          <input
            aria-label="Filter reports to date"
            min={filters.dateFrom || undefined}
            name="dateTo"
            onChange={updateField}
            type="date"
            value={filters.dateTo}
          />
        </label>

        <label className="report-filter">
          <span>Programme</span>
          <select
            aria-label="Filter reports by programme"
            name="programme"
            onChange={updateField}
            value={filters.programme}
          >
            <option value="">All programmes</option>
            {options.programmes.map((programme) => (
              <option key={programme} value={programme}>{programme}</option>
            ))}
          </select>
        </label>

        <label className="report-filter">
          <span>Review Type</span>
          <select
            aria-label="Filter reports by review type"
            name="reviewType"
            onChange={updateField}
            value={filters.reviewType}
          >
            <option value="">All review types</option>
            {options.reviewTypes.map((reviewType) => (
              <option key={reviewType} value={reviewType}>{reviewType}</option>
            ))}
          </select>
        </label>

        <label className="report-filter">
          <span>Review Status</span>
          <select
            aria-label="Filter reports by review status"
            name="reviewStatus"
            onChange={updateField}
            value={filters.reviewStatus}
          >
            <option value="">All review statuses</option>
            {options.reviewStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>

        <label className="report-filter">
          <span>Final Outcome</span>
          <select
            aria-label="Filter reports by final outcome"
            name="finalOutcome"
            onChange={updateField}
            value={filters.finalOutcome}
          >
            <option value="">All outcomes</option>
            {options.finalOutcomes.map((outcome) => (
              <option key={outcome} value={outcome}>{outcome}</option>
            ))}
          </select>
        </label>

        <button
          className="secondary-button report-clear-filters"
          disabled={!hasFilters}
          onClick={onClear}
          type="button"
        >
          Clear filters
        </button>
      </div>
    </section>
  )
}

export default ReportFilters
