/**
 * Status Badge Component matching SAWI Figma Tokens
 * 
 * - Active: Amber / Gold outline pill
 * - Suspended: Crimson Red outline pill
 */
export const Badge = ({ status = 'Active', className = '' }) => {
  const isSuspended = status?.toLowerCase() === 'suspended';

  if (isSuspended) {
    return (
      <span
        className={`
          inline-flex items-center justify-center px-3.5 py-1 rounded-full text-[12px] 
          font-medium font-['Outfit'] border select-none
          bg-[#33080D]/50 border-[#8F1D2C] text-[#E05364]
          ${className}
        `}
      >
        Suspended
      </span>
    );
  }

  return (
    <span
      className={`
        inline-flex items-center justify-center px-3.5 py-1 rounded-full text-[12px] 
        font-medium font-['Outfit'] border select-none
        bg-[#261E0E]/50 border-[#C99C47] text-[#F5C478]
        ${className}
      `}
    >
      Active
    </span>
  );
};

