function ReportMetrics({ label, metrics }) {
  return (
    <section aria-label={label} className="report-metrics">
      {metrics.map((metric) => (
        <article className="report-metric-card" key={metric.label}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
        </article>
      ))}
    </section>
  )
}

export default ReportMetrics
