import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  return (
    <button
      disabled={disabled || loading}
      className={`
        w-full h-[35px] rounded-[8px] bg-[#46050D] hover:bg-[#5a0711] active:bg-[#38040a]
        text-white font-['Outfit'] font-medium text-[12px] leading-none tracking-normal
        px-[16px] py-[10px] flex items-center justify-center gap-[6px]
        transition-all duration-150 select-none cursor-pointer
        disabled:opacity-60 disabled:cursor-not-allowed
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>Signing in...</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};
