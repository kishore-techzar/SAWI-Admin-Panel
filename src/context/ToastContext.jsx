import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

/**
 * Global Ultra-Modern Floating Pill Toast Provider for SAWI Admin Panel
 * Matches Figma SAWI Design Tokens:
 * - Position: Fixed Bottom Center (zero layout shift)
 * - Capsule shape: rounded-full with backdrop blur
 * - Success: Deep Burgundy/Gold (#EECF8F) theme
 * - Error: Crimson/Rose theme with subtle border glow
 */
export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null); // { id, message, type: 'success' | 'error' | 'info' }

  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now();
    setToast({ id, message, type });

    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, duration);
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}

      {/* Floating Pill Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-5 duration-200 select-none pointer-events-auto">
          <div
            className={`flex items-center gap-2.5 h-[44px] px-4 rounded-full border shadow-[0_12px_36px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all ${
              toast.type === 'error'
                ? 'bg-[#180306]/95 border-rose-500/40 text-rose-200'
                : toast.type === 'info'
                ? 'bg-[#111111]/95 border-sky-500/40 text-sky-200'
                : 'bg-[#160608]/95 border-[#EECF8F]/50 text-stone-100'
            }`}
          >
            {/* Status Icon */}
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#EECF8F] shrink-0" />
            )}

            {/* Message Text */}
            <span className="text-[13px] font-medium font-['Outfit'] tracking-wide pr-1 max-w-[420px] truncate">
              {toast.message}
            </span>

            {/* Close Button */}
            <button
              type="button"
              onClick={hideToast}
              className="p-1 rounded-full text-stone-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

