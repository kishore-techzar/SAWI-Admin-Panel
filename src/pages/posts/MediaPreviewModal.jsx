import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export function MediaPreviewModal({ media, index, title, onChange, onClose }) {
    const total = media.length;
    const item = media[index];

    const showPrev = () => onChange((index - 1 + total) % total);
    const showNext = () => onChange((index + 1) % total);

    // Keyboard: Esc closes, left/right arrows move
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft') onChange((index - 1 + total) % total);
            if (e.key === 'ArrowRight') onChange((index + 1) % total);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [index, total, onChange, onClose]);

    if (!item) return null;

    const arrowClass =
        'w-11 h-11 rounded-full bg-white/[0.1] hover:bg-white/[0.2] flex items-center justify-center text-white cursor-pointer';

    return createPortal(
        <div
            className="fixed inset-0 z-[1100] flex flex-col items-center justify-center gap-4 bg-black/90 p-6"
            onClick={onClose}
        >
            <button type="button" onClick={onClose} aria-label="Close preview" className={`${arrowClass} absolute top-5 right-5`}>
                <X className="w-5 h-5" />
            </button>

            {/* Image or video */}
            <div onClick={(e) => e.stopPropagation()}>
                {item.isVideo ? (
                    <video key={item.id} src={item.url} controls autoPlay className="max-h-[75vh] max-w-[85vw] rounded-[12px]" />
                ) : (
                    <img key={item.id} src={item.url} alt={title} className="max-h-[75vh] max-w-[85vw] rounded-[12px] object-contain" />
                )}
            </div>

            {/* Arrows and counter below */}
            {total > 1 && (
                <div className="flex items-center gap-5" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={showPrev} aria-label="Previous" className={arrowClass}>
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="text-[13px] text-stone-300 font-['Jost'] min-w-[48px] text-center">
                        {index + 1} / {total}
                    </span>
                    <button type="button" onClick={showNext} aria-label="Next" className={arrowClass}>
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>,
        document.body
    );
}
