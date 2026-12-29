import { ticketDisplayStatus, ticketStatusLabel } from './ticketHelpers';

const STATUS_STYLES = {
    open: 'bg-sky-400/10 border-sky-400/35 text-sky-300',
    viewed: 'bg-[#EECF8F]/10 border-[#EECF8F]/40 text-[#EECF8F]',
    resolved: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400',
    reinstated: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400',
    kept_suspended: 'bg-rose-500/10 border-rose-500/40 text-rose-300',
    closed: 'bg-white/[0.05] border-white/[0.16] text-stone-400',
};

const DOT_STYLES = {
    open: 'bg-sky-400',
    viewed: 'bg-[#EECF8F]',
    resolved: 'bg-emerald-400',
    reinstated: 'bg-emerald-400',
    kept_suspended: 'bg-rose-400',
    closed: 'bg-stone-500',
};

export const TicketStatusBadge = ({ status, decision, className = '' }) => {
    const key = ticketDisplayStatus(
        String(status || '').toLowerCase(),
        decision ? String(decision).toLowerCase() : null
    );
    const styleKey = STATUS_STYLES[key] ? key : 'closed';
    return (
        <span
            className={`inline-flex items-center justify-center gap-1.5 h-[24px] px-[10px] rounded-[10px] border text-[11px] font-medium font-['Outfit'] whitespace-nowrap select-none ${STATUS_STYLES[styleKey]
                } ${className}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${DOT_STYLES[styleKey]}`} />
            {ticketStatusLabel(key)}
        </span>
    );
};
