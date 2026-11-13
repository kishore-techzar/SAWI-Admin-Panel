import { Loader2, Inbox } from 'lucide-react';

/**
 * Reusable Common Table Component matching SAWI Figma Tokens
 * 
 * Outer container:
 * - border-radius: 14px
 * - background: rgba(0, 0, 0, 0.4)
 * - border: 1px solid rgba(255, 255, 255, 0.14)
 * - padding: 14px
 * - row height: 63px
 */
export const Table = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found',
  onRowClick,
}) => {
  return (
    <div
      className="w-full rounded-[14px] border border-white/[0.14] bg-black/40 backdrop-blur-md overflow-hidden"
      style={{
        padding: '14px',
      }}
    >
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse table-auto">
          {/* Header Row (height: 27px) */}
          <thead>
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
    </div>
  );
};

