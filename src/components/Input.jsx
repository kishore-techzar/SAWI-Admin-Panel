import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

export const Input = forwardRef(
  (
    {
      label,
      required = false,
      error,
      hint,
      prefixIcon: PrefixIcon,
      suffixIcon: SuffixIcon,
      onSuffixClick,
      className = '',
      type = 'text',
      ...props
    },
    ref
  ) => {
    return (
      <div className="w-full flex flex-col gap-[6px]">
        {/* Label */}
        {label && (
          <label className="text-[14px] font-normal leading-none text-white font-['Jost'] flex items-center gap-1">
            <span>{label}</span>
            {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        {/* Input Box */}
        <div className="relative flex items-center w-full">
          {PrefixIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-slate-500">
              <PrefixIcon className="w-4 h-4" />
            </div>
          )}

          <input
            ref={ref}
            type={type}
            className={`
              w-full h-[44px] rounded-[8px] bg-white border px-[12px]
              text-[13px] font-normal text-slate-900 placeholder:text-[12px] placeholder:text-[rgba(80,80,80,0.75)]
              outline-none transition-all duration-150 font-['Jost']
              ${PrefixIcon ? 'pl-9' : 'pl-[12px]'}
              ${SuffixIcon ? 'pr-9' : 'pr-[12px]'}
              ${
                error
                  ? 'border-rose-500 focus:ring-1 focus:ring-rose-500'
                  : 'border-white/[0.08] focus:border-[#46050D] focus:ring-1 focus:ring-[#46050D]'
              }
              ${className}
            `}
            {...props}
          />

          {SuffixIcon && (
            <button
              type="button"
              onClick={onSuffixClick}
              tabIndex={-1}
              className={`absolute right-3 flex items-center text-slate-500 hover:text-slate-800 transition-colors ${
                !onSuffixClick ? 'pointer-events-none' : ''
              }`}
            >
              <SuffixIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Error message */}
        {error && (
          <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-0.5 font-['Jost']">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
