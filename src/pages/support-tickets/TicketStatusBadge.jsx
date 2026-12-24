import { ticketStatusLabel } from './ticketHelpers';

const STATUS_STYLES = {
  open: 'bg-sky-400/10 border-sky-400/35 text-sky-300',
  in_progress: 'bg-[#EECF8F]/10 border-[#EECF8F]/40 text-[#EECF8F]',
  resolved: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400',
  closed: 'bg-white/[0.05] border-white/[0.16] text-stone-400',
};

const DOT_STYLES = {
  open: 'bg-sky-400',
  in_progress: 'bg-[#EECF8F]',
  resolved: 'bg-emerald-400',
  closed: 'bg-stone-500',
};

export const TicketStatusBadge = ({ status, className = '' }) => {
  const key = String(status || '').toLowerCase();
  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 h-[24px] px-[10px] rounded-[10px] border text-[11px] font-medium font-['Outfit'] whitespace-nowrap select-none ${
        STATUS_STYLES[key] || STATUS_STYLES.closed
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${DOT_STYLES[key] || DOT_STYLES.closed}`} />
      {ticketStatusLabel(status)}
    </span>
  );
};
