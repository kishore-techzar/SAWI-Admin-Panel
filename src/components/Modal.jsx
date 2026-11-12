import { useEffect } from 'react';

export const Modal = ({
  isOpen,
  onClose,
  children,
  className = '',
  maxWidth = 'max-w-[326px]',
}) => {
  // Close on ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with Blur */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[4px] transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div
        className={`
          relative z-10 w-full ${maxWidth} bg-[#0D0C0C] border border-white/[0.08]
          rounded-[20px] shadow-2xl p-[24px] flex flex-col items-center
          animate-in fade-in zoom-in-95 duration-150 select-none
          ${className}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

