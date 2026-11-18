import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Common Reusable Pagination Component for SAWI Admin Panel
 * Matches Figma styling: 
 * - Active page: Burgundy background (#46050D)
 * - Inactive: border white/[0.14], text-stone-300
 * - Text info: 'Showing X to Y of Z entries'
 */
export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  limit = 10,
  onPageChange,
}) => {
  if (totalItems === 0) return null;

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, totalItems);

  // Generate page numbers (e.g. [1, 2, 3] or with ellipsis)
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 px-2 select-none font-['Jost'] text-[12px]">
      {/* Left: Showing info */}
      <span className="text-stone-400">
        Showing <span className="text-white font-medium">{startItem}</span> to{' '}
        <span className="text-white font-medium">{endItem}</span> of{' '}
        <span className="text-white font-medium">{totalItems}</span> entries
      </span>

      {/* Right: Page controls */}
      <div className="flex items-center gap-1.5">
        {/* Prev Button */}
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="h-[30px] px-2.5 rounded-[7px] border border-white/[0.14] bg-white/[0.04] text-stone-300 hover:bg-white/[0.1] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center cursor-pointer text-xs"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Page Number Buttons */}
        {getPageNumbers().map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`h-[30px] min-w-[30px] px-2 rounded-[7px] text-[12px] font-medium font-['Outfit'] transition-all flex items-center justify-center cursor-pointer ${
              page === currentPage
                ? 'bg-[#46050D] text-[#EECF8F] border border-[#EECF8F]/40 shadow-sm'
                : 'border border-white/[0.14] bg-white/[0.04] text-stone-300 hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            {page}
          </button>
        ))}

        {/* Next Button */}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="h-[30px] px-2.5 rounded-[7px] border border-white/[0.14] bg-white/[0.04] text-stone-300 hover:bg-white/[0.1] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center cursor-pointer text-xs"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};