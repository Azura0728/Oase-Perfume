export const PAGE_SIZE = 10;

function Pagination({
  currentPage,
  pageCount,
  totalItems,
  onPageChange,
  pageSize = PAGE_SIZE,
}) {
  if (totalItems === 0) return null;

  const firstItem = (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Menampilkan {firstItem}–{lastItem} dari {totalItems} data
      </p>
      {pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            className="btn btn-outline justify-center px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Sebelumnya
          </button>
          <span className="whitespace-nowrap text-xs text-muted">
            Halaman {currentPage} dari {pageCount}
          </span>
          <button
            type="button"
            className="btn btn-outline justify-center px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === pageCount}
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}

export default Pagination;
