import { Loader2, Inbox, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Reusable Common Table Component with Built-in Pagination for SAWI Admin Portal
 *
 * @param {Array} columns - Array of column definitions: [{ key, label, className, render }]
 * @param {Array} data - Array of row objects to render
 * @param {boolean} loading - Displays loading spinner when true
 * @param {string} emptyMessage - Custom text when data array is empty
 * @param {function} onRowClick - Optional callback when a row is clicked
 * @param {Object} pagination - Optional pagination configuration:
 *    {
 *      currentPage: number,
 *      totalPages: number,
 *      totalItems: number,
 *      itemsPerPage: number,
 *      onPageChange: (pageNumber) => void
 *    }
 */
export const Table = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found',
  onRowClick,
  pagination,
}) => {
  // Helper to generate smart visible page numbers (e.g. 1, 2, 3 ... 10)
  const getPageNumbers = () => {
    if (!pagination) return [];
    const { currentPage, totalPages } = pagination;
    const pages = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const startItem = pagination
    ? (pagination.currentPage - 1) * (pagination.itemsPerPage || 10) + 1
    : 1;
  const endItem = pagination
    ? Math.min(pagination.currentPage * (pagination.itemsPerPage || 10), pagination.totalItems)
    : data.length;

  return (
    <div
      className="w-full rounded-[14px] border border-white/[0.14] bg-black/40 backdrop-blur-md overflow-hidden flex flex-col"
      style={{
        padding: '14px',
      }}
    >
      <div className="w-full overflow-x-auto max-h-[calc(100vh-260px)] overflow-y-auto">
        <table className="w-full text-left border-collapse table-auto">
          {/* Header Row (height: 27px) */}
          <thead className="sticky top-0 bg-[#0D0C0C] z-10">
            <tr className="border-b border-white/[0.08] h-[27px]">
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`
                    pb-3 text-[11px] font-medium font-['Outfit'] 
                    text-[#8E8E93] uppercase tracking-wider select-none px-4
                    ${col.className || ''}
                  `}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          {/* Body Rows (height: ~63px per row) */}
          <tbody className="divide-y divide-white/[0.06] text-[13px] font-['Jost']">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-20 text-center">
                  <div className="flex flex-col items-center justify-center gap-3 text-stone-400">
                    <Loader2 className="w-6 h-6 animate-spin text-[#46050D]" />
                    <span className="text-xs">Loading records...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-20 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-stone-400">
                    <div className="w-12 h-12 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-stone-500">
                      <Inbox className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium text-stone-300 font-['Outfit']">
                      {emptyMessage}
                    </p>
                    <p className="text-xs text-stone-500">
                      There are currently no items to display.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`
                    h-[63px] transition-colors duration-150 text-stone-200
                    hover:bg-white/[0.02]
                    ${onRowClick ? 'cursor-pointer' : ''}
                  `}
                >
                  {columns.map((col, colIndex) => (
                    <td
                      key={col.key || colIndex}
                      className={`px-4 align-middle ${col.className || ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Built-in Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-['Jost'] select-none">
          {/* Left: Entries Info */}
          <div className="text-[#8E8E93]">
            Showing <span className="text-white font-medium">{startItem}</span> to{' '}
            <span className="text-white font-medium">{endItem}</span> of{' '}
            <span className="text-white font-medium">
              {pagination.totalItems?.toLocaleString() || 0}
            </span>{' '}
            results
          </div>

          {/* Right: Page Navigation Controls */}
          <div className="flex items-center gap-1.5">
            {/* Previous Page Button */}
            <button
              type="button"
              disabled={pagination.currentPage <= 1}
              onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
              className="p-1.5 rounded-[8px] border border-white/[0.08] hover:border-white/[0.2] bg-white/[0.02] hover:bg-white/[0.06] text-stone-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Page Number Pills */}
            <div className="flex items-center gap-1">
              {getPageNumbers().map((page, pIdx) => {
                if (page === '...') {
                  return (
                    <span
                      key={`dots-${pIdx}`}
                      className="px-2 text-stone-500 font-medium"
                    >
                      ...
                    </span>
                  );
                }

                const isActive = pagination.currentPage === page;
                return (
                  <button
                    key={`page-${page}`}
                    type="button"
                    onClick={() => pagination.onPageChange(page)}
                    className={`
                      min-w-[32px] h-[32px] px-2 rounded-[8px] text-[12px] font-['Outfit'] font-medium
                      transition-all duration-150 cursor-pointer flex items-center justify-center
                      ${
                        isActive
                          ? 'bg-[#46050D] text-white border border-[#6b0915] shadow-sm shadow-[#46050D]/30'
                          : 'bg-white/[0.02] border border-white/[0.08] text-stone-300 hover:text-white hover:bg-white/[0.06]'
                      }
                    `}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            {/* Next Page Button */}
            <button
              type="button"
              disabled={pagination.currentPage >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
              className="p-1.5 rounded-[8px] border border-white/[0.08] hover:border-white/[0.2] bg-white/[0.02] hover:bg-white/[0.06] text-stone-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
