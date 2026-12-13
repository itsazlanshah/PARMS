function ReportTable({ columns, label, rows }) {
  if (rows.length === 0) {
    return (
      <div className="report-empty-state" role="status">
        <h3>No report data available</h3>
        <p>There are no records matching the selected filters.</p>
      </div>
    )
  }

  return (
    <div className="report-table-wrap">
      <table aria-label={label} className="report-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row.id || row.reviewId || row.studentId || `${rowIndex}`}>
              {columns.map((column) => (
                <td key={column.key}>
                  {row[column.key] === '' || row[column.key] === null || row[column.key] === undefined
                    ? 'Not recorded'
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ReportTable
