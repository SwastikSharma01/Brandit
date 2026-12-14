export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total } = pagination;
  return (
    <nav className="m1-pagination" aria-label="Pagination">
      <button type="button" className="m1-btn m1-btn-ghost m1-btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span className="m1-muted">
        Page {page} of {totalPages} · {total} total
      </span>
      <button type="button" className="m1-btn m1-btn-ghost m1-btn-sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
