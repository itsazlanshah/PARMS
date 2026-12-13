const chartRadius = 60
const chartCircumference = 2 * Math.PI * chartRadius

function ReviewOverview({ reviewStatusData }) {
  if (reviewStatusData === null) {
    return (
      <section aria-labelledby="review-overview-heading" className="content-card review-overview">
        <header className="section-header overview-header">
          <div>
            <h2 id="review-overview-heading">Review Overview</h2>
            <p>Distribution of postgraduate academic reviews by current status</p>
          </div>
          <span className="cycle-badge">Stored review data unavailable</span>
        </header>
        <p role="status">Review status totals cannot be calculated from the stored data.</p>
      </section>
    )
  }

  const totalReviews = reviewStatusData.reduce((total, item) => total + item.value, 0)
  const segments = reviewStatusData.map((item, index) => {
    const percentage = (item.value / totalReviews) * 100
    const segmentLength = (percentage / 100) * chartCircumference
    const dashOffset = reviewStatusData
      .slice(0, index)
      .reduce(
        (offset, previousItem) =>
          offset + (previousItem.value / totalReviews) * chartCircumference,
        0,
      )

    return { ...item, percentage, segmentLength, dashOffset }
  })

  return (
    <section aria-labelledby="review-overview-heading" className="content-card review-overview">
      <header className="section-header overview-header">
        <div>
          <h2 id="review-overview-heading">Review Overview</h2>
          <p>Distribution of postgraduate academic reviews by current status</p>
        </div>
        <span className="cycle-badge">All stored reviews</span>
      </header>

      <div className="overview-content">
        <div className="donut-wrap">
          <svg
            aria-label={`Review status distribution: ${segments
              .map((item) => `${item.percentage.toFixed(0)}% ${item.label}`)
              .join(', ')}`}
            className="donut-chart"
            role="img"
            viewBox="0 0 160 160"
          >
            <circle
              className="donut-track"
              cx="80"
              cy="80"
              r={chartRadius}
              fill="none"
              strokeWidth="18"
            />
            {segments.map((item) => (
              <circle
                className={`donut-segment ${item.tone}`}
                cx="80"
                cy="80"
                key={item.label}
                r={chartRadius}
                fill="none"
                strokeWidth="18"
                strokeDasharray={`${item.segmentLength} ${chartCircumference}`}
                strokeDashoffset={-item.dashOffset}
              />
            ))}
          </svg>
          <div className="donut-total">
            <span>{totalReviews}</span>
            <span>Total Reviews</span>
          </div>
        </div>

        <div aria-label="Review status totals" className="status-breakdown">
          {segments.map((item) => (
            <div className="status-row" key={item.label}>
              <div className="status-heading">
                <span className="status-name">
                  <span aria-hidden="true" className={`status-dot ${item.tone}`} />
                  {item.label}
                </span>
                <span className="status-amount">
                  {item.value} ({item.percentage.toFixed(0)}%)
                </span>
              </div>
              <div
                aria-label={`${item.percentage.toFixed(0)}% ${item.label}`}
                className="status-track"
                role="img"
              >
                <span
                  className={`status-fill ${item.tone}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ReviewOverview
