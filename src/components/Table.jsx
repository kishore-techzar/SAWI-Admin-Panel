import { Loader2, Inbox } from 'lucide-react';
import { Pagination } from './Pagination';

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
      <div className="w-full overflow-x-auto max-h-[calc(100vh-340px)] overflow-y-auto">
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

      {/* Common Pagination Footer */}
      {pagination && (
        <div className="mt-2 pt-2 border-t border-white/[0.06]">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            limit={pagination.itemsPerPage || 10}
            onPageChange={pagination.onPageChange}
          />
        </div>
      )}
    </div>
  );
};
