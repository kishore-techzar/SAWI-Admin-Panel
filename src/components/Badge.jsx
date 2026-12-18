/**
 * Status Badge Component matching SAWI Figma Tokens
 * 
 * - Live / Active: Amber/Champagne outline pill (border: 1px solid rgba(238, 207, 143, 0.5))
 * - Suspended: Crimson Red outline pill
 */
export const Badge = ({ status = 'Live', className = '' }) => {
  const normalized = status?.toLowerCase();

  if (normalized === 'suspended' || normalized === 'hidden' || normalized === 'inactive') {
    return (
      <span
        className={`
          inline-flex items-center justify-center h-[23px] px-[10px] rounded-[10px] text-[11px] 
          font-medium font-['Outfit'] border select-none
          bg-[#33080D]/50 border-[#8F1D2C] text-[#E05364]
          ${className}
        `}
      >
        {status}
      </span>
    );
  }

  if (normalized === 'sold') {
    return (
      <span
        className={`
          inline-flex items-center justify-center h-[23px] px-[10px] rounded-[10px] text-[11px] 
          font-medium font-['Outfit'] border select-none
          bg-emerald-500/10 border-emerald-500/40 text-emerald-400
          ${className}
        `}
      >
        Sold
      </span>
    );
  }

  // Exact Figma "Live" Spec:
  // width: ~44px, height: 23px, border-radius: 10px, border: 1px solid rgba(238, 207, 143, 0.5)
  return (
    <span
      className={`
        inline-flex items-center justify-center h-[23px] px-[10px] rounded-[10px] text-[11px] 
        font-medium font-['Outfit'] border select-none
        bg-[#EECF8F]/[0.08] border-[#EECF8F]/50 text-[#EECF8F]
        ${className}
      `}
    >
      Live
    </span>
  );
};
