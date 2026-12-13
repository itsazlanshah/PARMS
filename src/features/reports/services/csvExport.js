function escapeCsvCell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replaceAll('"', '""')}"`
}

export function createCsvContent(columns, rows) {
  const headerRow = columns.map((column) => escapeCsvCell(column.label)).join(',')
  const dataRows = rows.map((row) =>
    columns.map((column) => escapeCsvCell(row[column.key])).join(','),
  )
  return [headerRow, ...dataRows].join('\r\n')
}

export function downloadCsv(filename, content) {
  if (
    typeof window === 'undefined' ||
    typeof window.URL.createObjectURL !== 'function'
  ) {
    throw new Error('CSV download is not available in this browser.')
  }

  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.hidden = true
  document.body.appendChild(link)

  try {
    link.click()
  } finally {
    link.remove()
    window.URL.revokeObjectURL(url)
  }
}
