import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary', // 'primary' | 'stroke' | 'outline' | 'secondary' | 'danger'
  size = 'md', // 'sm' (35px) | 'lg' (44px)
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'h-[35px] text-[12px] py-[10px] px-[16px]',
    lg: 'h-[44px] text-[14px] py-[14px] px-[24px]',
    md: 'h-[44px] text-[13px] py-[12px] px-[20px]',
  };

  const variantStyles = {
    // Primary: SAWI Brand Burgundy / Maroon
    primary:
      'bg-[#46050D] hover:bg-[#5a0711] active:bg-[#38040a] text-white border border-[#5a0711]/40',
    // Stroke / Outline: Figma Spec (1px solid #EAEBEB, transparent bg, white text)
    stroke:
      'bg-transparent hover:bg-white/[0.06] active:bg-white/[0.1] text-white border border-[#EAEBEB]/90',
    outline:
      'bg-transparent hover:bg-white/[0.06] active:bg-white/[0.1] text-white border border-white/[0.2]',
    // Secondary
    secondary:
      'bg-white/[0.06] hover:bg-white/[0.1] active:bg-white/[0.04] text-white border border-white/[0.08]',
    // Danger
    danger:
      'bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`
        w-full rounded-[8px] font-['Outfit'] font-medium leading-none tracking-normal
        flex items-center justify-center gap-[8px]
        transition-all duration-150 select-none cursor-pointer
        disabled:opacity-60 disabled:cursor-not-allowed
        ${sizeStyles[size] || sizeStyles.md}
        ${variantStyles[variant] || variantStyles.primary}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};
