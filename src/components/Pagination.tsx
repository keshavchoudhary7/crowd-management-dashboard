type Props = {
  page: number
  pageSize: number
  totalRecords: number
  totalPages: number
  onPage: (page: number) => void
  onPageSize: (size: number) => void
  busy: boolean
}

const SIZES = [10, 25, 50, 100]

export default function Pagination({ page, pageSize, totalRecords, totalPages, onPage, onPageSize, busy }: Props) {
  const first = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, totalRecords)

  return (
    <div className="pagination">
      <p className="muted">
        Showing {first}-{last} of {totalRecords.toLocaleString('en-IN')}
      </p>

      <div className="pagination-controls">
        <label className="rows-picker">
          Rows
          <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
            {SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <button type="button" className="button" onClick={() => onPage(page - 1)} disabled={page <= 1 || busy}>
          Previous
        </button>
        <span className="page-number">
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages || busy}
        >
          Next
        </button>
      </div>
    </div>
  )
}
