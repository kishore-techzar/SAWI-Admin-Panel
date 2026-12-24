import { useEffect, useState } from 'react';
import {
    X,
    Loader2,
    MessageSquare,
    User,
    Mail,
    Phone,
    Ban,
    CheckCircle2,
    RotateCcw,
    Clock,
    History,
    ExternalLink,
    AlertTriangle,
    FileText,
    ShieldAlert,
    Lock,
} from 'lucide-react';
import { supportTicketApi } from '../../api/supportTicket.api';
import { userApi } from '../../api/user.api';
import { SERVER_BASE_URL } from '../../api/axios';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { TicketStatusBadge } from './TicketStatusBadge';
import {
    TICKET_DECISION_LABELS,
    TICKET_PROGRESS_OPTIONS,
    formatTicketDate,
    formatTicketDateTime,
    ticketStatusLabel,
} from './ticketHelpers';

const HISTORY_TONES = {
    created: 'bg-sky-400/10 border-sky-400/30 text-sky-300',
    status_changed: 'bg-[#EECF8F]/10 border-[#EECF8F]/30 text-[#EECF8F]',
    note_added: 'bg-white/[0.05] border-white/[0.15] text-stone-300',
    resolved: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    closed: 'bg-stone-500/15 border-stone-500/35 text-stone-300',
    reinstated: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    kept_suspended: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
    reinstatement_notice_sent: 'bg-sky-400/10 border-sky-400/30 text-sky-300',
    reinstatement_notice_failed: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    suspension_notice_sent: 'bg-sky-400/10 border-sky-400/30 text-sky-300',
    suspension_notice_failed: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
};

const describeHistoryEntry = (item) => {
    const from = ticketStatusLabel(item.from_status);
    const to = ticketStatusLabel(item.to_status);

    switch (item.action) {
        case 'created':
            return { title: 'Ticket raised', note: item.note };
        case 'status_changed':
            return { title: `Status changed from ${from} to ${to}`, note: item.note };
        case 'note_added':
            return { title: 'Handling note added', note: item.note };
        case 'resolved':
            return { title: 'Ticket resolved', note: item.note };
        case 'closed':
            return { title: 'Ticket closed', note: item.note };
        case 'reinstated':
            return { title: 'Appeal approved — account reinstated', note: item.note };
        case 'kept_suspended':
            return { title: 'Appeal reviewed — account kept suspended', note: item.note };
        case 'reinstatement_notice_sent':
            return { title: 'Reinstatement notice sent', note: item.note };
        case 'reinstatement_notice_failed':
            return { title: 'Reinstatement notice could not be sent', note: item.note };
        case 'suspension_notice_sent':
            return { title: 'Decision email sent to user', note: item.note };
        case 'suspension_notice_failed':
            return { title: 'Decision email could not be sent', note: item.note };
        default:
            return {
                title: item.action ? item.action.replace(/_/g, ' ') : 'Ticket updated',
                note: item.note,
            };
    }
};

export const TicketDetailsDrawer = ({
    isOpen,
    ticketId,
    onClose,
    onUpdated,
    onOpenUser,
}) => {
    const { hasPermission } = useAuth();
    const { showToast } = useToast();

    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const [savingStatus, setSavingStatus] = useState(false);
    const [confirmDecision, setConfirmDecision] = useState(null);
    const [keepReason, setKeepReason] = useState('');
    const [keepCustomReason, setKeepCustomReason] = useState('');
    const [suspensionReasons, setSuspensionReasons] = useState([]);
    const [deciding, setDeciding] = useState(false);
    const [activeTab, setActiveTab] = useState('details');

    useEffect(() => {
        userApi
            .getSuspensionReasons()
            .then((res) => {
                if (res.success && Array.isArray(res.data)) {
                    setSuspensionReasons(res.data);
                } else if (res.success && Array.isArray(res.data?.reasons)) {
                    setSuspensionReasons(res.data.reasons);
                }
            })
            .catch(() => {});
    }, []);

    const loadTicket = async (id, { silent = false } = {}) => {
        if (!id) return;
        if (!silent) {
            setLoading(true);
            setTicket(null);
        }
        setError('');
        try {
            const res = await supportTicketApi.getTicketById(id);
            const data = res.data || null;
            setTicket(data);
            setStatus(data?.status || '');
        } catch (err) {
            const message = err.response?.data?.error?.message || 'Failed to load ticket details';
            if (silent) {
                showToast(message, 'error');
            } else {
                setError(message);
            }
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        if (!isOpen || !ticketId) return;
        // Loads the selected ticket and initialises the status control from the response.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActiveTab('details');
        loadTicket(ticketId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, ticketId]);

    const handleClose = () => {
        if (deciding || savingStatus) return;
        setConfirmDecision(null);
        setKeepReason('');
        setKeepCustomReason('');
        setStatus('');
        setTicket(null);
        setError('');
        setActiveTab('details');
        onClose?.();
    };

    if (!isOpen) return null;

    const isClosed = ticket?.status === 'closed';
    const canManageTicket =
        hasPermission('support_ticket.manage') && (ticket?.permissions?.can_manage ?? true);
    const canReinstateAccount =
        hasPermission('user.reinstate') && (ticket?.permissions?.can_reinstate ?? true);
    const accountSuspended = ticket?.user?.status === 'suspended';
    const progressOptions =
        !status || TICKET_PROGRESS_OPTIONS.some((option) => option.value === status)
            ? TICKET_PROGRESS_OPTIONS
            : [...TICKET_PROGRESS_OPTIONS, { value: status, label: ticketStatusLabel(status) }];
    const userStatusLabel = ticket?.user?.status
        ? ticket.user.status.charAt(0).toUpperCase() + ticket.user.status.slice(1)
        : 'Unknown';
    const historyCount = ticket?.history?.length || 0;
    const secondaryDateLabel = isClosed
        ? 'Closed on'
        : ticket?.resolved_at
            ? 'Resolved on'
            : 'Last updated';
    const secondaryDateValue = isClosed
        ? ticket?.closed_at
        : ticket?.resolved_at || ticket?.updated_at;

    const handleStatusChange = async (event) => {
        const nextStatus = event.target.value;
        if (!ticket || isClosed || !canManageTicket) return;
        if (!nextStatus || nextStatus === ticket.status) return;

        const previousStatus = ticket.status;
        setStatus(nextStatus);
        setSavingStatus(true);
        try {
            const res = await supportTicketApi.updateTicket(ticket.id, { status: nextStatus });
            setTicket(res.data);
            setStatus(res.data?.status || nextStatus);
            showToast(res.message || 'Ticket status updated', 'success');
            onUpdated?.();
        } catch (err) {
            setStatus(previousStatus);
            showToast(err.response?.data?.error?.message || 'Failed to update ticket status', 'error');
        } finally {
            setSavingStatus(false);
        }
    };

    const closeDecisionConfirm = () => {
        if (deciding) return;
        setConfirmDecision(null);
        setKeepReason('');
        setKeepCustomReason('');
    };

    const openDecisionConfirm = (decision) => {
        if (!ticket || isClosed || !canManageTicket) return;
        if (decision === 'reinstate' && !canReinstateAccount) {
            showToast('Reinstate Users permission is required to reinstate an account', 'error');
            return;
        }
        setKeepReason('');
        setKeepCustomReason('');
        setConfirmDecision({ decision });
    };

    const submitDecision = async (payload) => {
        if (!ticket) return;
        setDeciding(true);
        try {
            const res = await supportTicketApi.decideTicket(ticket.id, payload);
            setTicket(res.data);
            setStatus(res.data?.status || 'closed');
            setConfirmDecision(null);
            setKeepReason('');
            setKeepCustomReason('');
            showToast(
                res.message || 'Ticket decision recorded',
                res.notice_sent === false ? 'info' : 'success'
            );
            onUpdated?.();
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to record decision', 'error');
        } finally {
            setDeciding(false);
        }
    };

    const handleConfirmDecision = () => {
        if (!ticket || !confirmDecision) return;
        submitDecision({ decision: confirmDecision.decision });
    };

    const handleKeepSuspendedSubmit = (event) => {
        event.preventDefault();
        if (!ticket) return;
        if (!keepReason) {
            showToast('Please select a reason for keeping the account suspended', 'error');
            return;
        }
        if (keepReason === 'Other' && !keepCustomReason.trim()) {
            showToast('Please enter a custom reason', 'error');
            return;
        }
        const note = keepReason === 'Other' ? keepCustomReason.trim() : keepReason;
        submitDecision({ decision: 'keep_suspended', note });
    };

    const confirmingReinstate = confirmDecision?.decision === 'reinstate';

    return (
        <>
            <div className="fixed inset-0 z-50 flex justify-end">
                <div
                    className="fixed inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity"
                    onClick={handleClose}
                />

                <aside className="relative z-10 w-full max-w-[640px] h-full bg-[#111111] border-l border-white/[0.16] flex flex-col shadow-2xl">
                    {/* Drawer Header */}
                    <div className="min-h-[72px] px-6 sm:px-7 py-4 flex items-center justify-between gap-4 border-b border-dashed border-white/[0.12] shrink-0">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h2 className="text-[20px] font-medium text-white font-['Outfit'] leading-tight break-words">
                                    {ticket ? ticket.subject || 'Support ticket' : 'Ticket Details'}
                                </h2>
                                {ticket && <TicketStatusBadge status={ticket.status} />}
                            </div>
                            <p className="text-[12px] text-[#8E8E93] font-['Jost'] mt-2 truncate">
                                {ticket ? ticket.ticket_reference : 'Loading support ticket...'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            className="w-8 h-8 rounded-[8px] border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer shrink-0"
                            aria-label="Close ticket details"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {ticket && !loading && !error && (
                        <div
                            role="tablist"
                            aria-label="Ticket details sections"
                            className="flex items-center gap-2 px-6 sm:px-7 border-b border-white/[0.08] bg-white/[0.015] shrink-0"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'details'}
                                onClick={() => setActiveTab('details')}
                                className={`inline-flex items-center gap-2 h-[46px] px-3.5 border-b-2 text-[13px] font-medium font-['Outfit'] transition-colors cursor-pointer ${activeTab === 'details'
                                    ? 'border-[#EECF8F] text-white'
                                    : 'border-transparent text-[#8E8E93] hover:text-stone-200'
                                    }`}
                            >
                                <FileText className="w-4 h-4" />
                                Details
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'history'}
                                onClick={() => setActiveTab('history')}
                                className={`inline-flex items-center gap-2 h-[46px] px-3.5 border-b-2 text-[13px] font-medium font-['Outfit'] transition-colors cursor-pointer ${activeTab === 'history'
                                    ? 'border-[#EECF8F] text-white'
                                    : 'border-transparent text-[#8E8E93] hover:text-stone-200'
                                    }`}
                            >
                                <History className="w-4 h-4" />
                                History
                                <span
                                    className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full border text-[11px] font-medium font-['Jost'] ${activeTab === 'history'
                                        ? 'border-[#EECF8F]/40 bg-[#EECF8F]/10 text-[#EECF8F]'
                                        : 'border-white/[0.12] bg-white/[0.04] text-[#8E8E93]'
                                        }`}
                                >
                                    {historyCount}
                                </span>
                            </button>
                        </div>
                    )}

                    <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-6 space-y-6">
                        {loading ? (
                            <div className="py-20 flex flex-col items-center justify-center gap-3 text-stone-400">
                                <Loader2 className="w-6 h-6 animate-spin text-[#EECF8F]" />
                                <span className="text-[13px] font-['Jost']">Loading ticket details...</span>
                            </div>
                        ) : error ? (
                            <div className="rounded-[12px] border border-rose-500/25 bg-rose-500/[0.06] p-5 text-center space-y-3">
                                <AlertTriangle className="w-7 h-7 text-rose-400 mx-auto" />
                                <p className="text-[13px] text-rose-200 font-['Jost']">{error}</p>
                                <div className="w-[160px] mx-auto">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => loadTicket(ticketId)}
                                    >
                                        Try again
                                    </Button>
                                </div>
                            </div>
                        ) : ticket ? (
                            activeTab === 'details' ? (
                                <>
                                    <section className="rounded-[12px] border border-white/[0.10] bg-white/[0.03] overflow-hidden">
                                        <div className="p-5">
                                            <SectionTitle icon={MessageSquare} title="Query description" />
                                            <p className="text-[13px] leading-relaxed text-stone-200 font-['Jost'] whitespace-pre-wrap break-words mt-2.5">
                                                {ticket.query_description || 'No description provided.'}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 px-5 py-4 border-t border-white/[0.06] bg-black/20">
                                            <div>
                                                <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">
                                                    Reference
                                                </p>
                                                <p className="text-[12px] text-stone-200 font-['Jost'] mt-1 break-all">
                                                    {ticket.ticket_reference}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">
                                                    Date raised
                                                </p>
                                                <p className="text-[12px] text-stone-200 font-['Jost'] mt-1">
                                                    {formatTicketDateTime(ticket.created_at)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">
                                                    {secondaryDateLabel}
                                                </p>
                                                <p className="text-[12px] text-stone-200 font-['Jost'] mt-1">
                                                    {formatTicketDateTime(secondaryDateValue)}
                                                </p>
                                            </div>
                                        </div>

                                        {isClosed && <ClosedSummary ticket={ticket} />}
                                    </section>

                                    <section>
                                        <SectionTitle icon={User} title="Account context" />
                                        <div className="mt-3 rounded-[12px] border border-white/[0.06] bg-white/[0.015] p-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    {ticket.user?.avatar_url ? (
                                                        <img
                                                            src={
                                                                ticket.user.avatar_url.startsWith('http')
                                                                    ? ticket.user.avatar_url
                                                                    : `${SERVER_BASE_URL}${ticket.user.avatar_url}`
                                                            }
                                                            alt={ticket.user?.name || 'User'}
                                                            referrerPolicy="no-referrer"
                                                            className="w-10 h-10 rounded-full object-cover border border-white/[0.12] shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8C7A68] to-[#54483C] border border-white/[0.12] flex items-center justify-center text-white font-medium font-['Outfit'] shrink-0">
                                                            {(ticket.user?.name || 'U').charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="text-[14px] text-white font-medium font-['Outfit'] truncate">
                                                            {ticket.user?.name || 'Unknown user'}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Badge status={userStatusLabel} />
                                                            {ticket.user?.joined_at && (
                                                                <span className="text-[11px] text-[#8E8E93] font-['Jost']">
                                                                    Joined {formatTicketDate(ticket.user.joined_at)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => onOpenUser?.(ticket.user_id, ticket.user)}
                                                    className="inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[8px] border border-white/[0.14] bg-white/[0.03] hover:bg-white/[0.08] text-[12px] text-stone-200 font-['Jost'] transition-colors cursor-pointer shrink-0"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                    View user
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3.5 pt-3.5 border-t border-white/[0.06]">
                                                <InfoRow icon={Mail} label="Email" value={ticket.user?.email} />
                                                <InfoRow icon={Phone} label="Phone" value={ticket.user?.phone} />
                                            </div>

                                            {(ticket.user?.suspension_reason ||
                                                ticket.user?.suspended_at ||
                                                accountSuspended) && (
                                                    <div className="mt-3.5 pt-3.5 border-t border-white/[0.06]">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <Ban className="w-3.5 h-3.5 text-rose-300" />
                                                            <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">
                                                                Suspension reason
                                                            </p>
                                                        </div>
                                                        <p className="text-[12px] text-rose-200 font-['Jost'] leading-relaxed whitespace-pre-wrap break-words mt-1.5">
                                                            {ticket.user?.suspension_reason ||
                                                                'No suspension reason is recorded for this account.'}
                                                        </p>
                                                        {ticket.user?.suspended_at && (
                                                            <p className="text-[11px] text-rose-300/70 font-['Jost'] mt-1.5">
                                                                Account suspended on {formatTicketDateTime(ticket.user.suspended_at)}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    </section>

                                    {!isClosed && (
                                        <section>
                                            <SectionTitle icon={FileText} title="Handle query & update status" />
                                            {canManageTicket ? (
                                                <div className="mt-3 rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-4">
                                                    <label
                                                        htmlFor="ticket-progress-status"
                                                        className="block text-[12px] text-stone-200 font-['Jost'] mb-1.5"
                                                    >
                                                        Ticket status
                                                    </label>
                                                    <select
                                                        id="ticket-progress-status"
                                                        value={status}
                                                        onChange={handleStatusChange}
                                                        disabled={savingStatus}
                                                        className="w-full h-[42px] px-3 rounded-[8px] border border-white/[0.1] bg-[#121010] text-[13px] text-stone-200 font-['Jost'] outline-none focus:border-[#EECF8F]/50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                                                    >
                                                        {progressOptions.map((option) => (
                                                            <option key={option.value} value={option.value}>
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <p className="text-[11px] text-[#8E8E93] font-['Jost'] mt-1.5 flex items-center gap-1.5">
                                                        {savingStatus ? (
                                                            <>
                                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                                Saving status...
                                                            </>
                                                        ) : (
                                                            'Status changes are saved automatically.'
                                                        )}
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="mt-3 rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-4 flex items-start gap-2.5 text-[12px] text-amber-200/85 font-['Jost']">
                                                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                                                    <span>
                                                        View-only access. Manage Support Tickets permission is required to update
                                                        the ticket status.
                                                    </span>
                                                </div>
                                            )}
                                        </section>
                                    )}

                                    {!isClosed && (
                                        <section>
                                            <SectionTitle icon={ShieldAlert} title="Appeal decision" />
                                            <div className="mt-3 rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-4 space-y-4">
                                                {canManageTicket ? (
                                                    <>
                                                        <p className="text-[12px] text-[#8E8E93] font-['Jost'] leading-relaxed">
                                                            Reinstate the account to make it active again and send the reinstatement
                                                            notice, or keep the account suspended with a reason that is emailed to
                                                            the user. Either decision closes the ticket.
                                                        </p>

                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={() => openDecisionConfirm('reinstate')}
                                                                disabled={deciding || !canReinstateAccount || !accountSuspended}
                                                                title={
                                                                    !canReinstateAccount
                                                                        ? 'Reinstate Users permission is required'
                                                                        : !accountSuspended
                                                                            ? 'This account is no longer suspended'
                                                                            : undefined
                                                                }
                                                                className="h-[44px] rounded-[8px] bg-emerald-600/90 hover:bg-emerald-600 border border-emerald-400/30 text-white text-[13px] font-medium font-['Outfit'] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                                                            >
                                                                <RotateCcw className="w-4 h-4" />
                                                                Reinstate account
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openDecisionConfirm('keep_suspended')}
                                                                disabled={deciding}
                                                                className="h-[44px] rounded-[8px] border border-rose-500/40 bg-rose-500/[0.06] hover:bg-rose-500/[0.14] text-rose-200 text-[13px] font-medium font-['Outfit'] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                                                            >
                                                                <Ban className="w-4 h-4" />
                                                                Keep suspended
                                                            </button>
                                                        </div>

                                                        {!canReinstateAccount && (
                                                            <p className="text-[11px] text-amber-300/85 font-['Jost'] flex items-center gap-1.5">
                                                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                                                Reinstate Users permission is required to reinstate an account.
                                                            </p>
                                                        )}
                                                        {!accountSuspended && (
                                                            <p className="text-[11px] text-[#8E8E93] font-['Jost']">
                                                                This account is currently {ticket.user?.status || 'not suspended'}; it
                                                                cannot be reinstated again.
                                                            </p>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="flex items-start gap-2.5 text-[12px] text-amber-200/85 font-['Jost']">
                                                        <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                                                        <span>
                                                            View-only access. Manage Support Tickets permission is required to
                                                            record an appeal decision.
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </section>
                                    )}

                                </>
                            ) : (
                                <HistoryTimeline history={ticket.history || []} />
                            )
                        ) : null}
                    </div>
                </aside>
            </div>

            <Modal
                isOpen={Boolean(confirmDecision)}
                onClose={closeDecisionConfirm}
                maxWidth={confirmingReinstate ? 'max-w-[430px]' : 'max-w-[425px]'}
            >
                {confirmingReinstate ? (
                    <div className="p-7 w-full flex flex-col items-center text-center">
                        <div className="w-14 h-14 rounded-full border flex items-center justify-center mb-4 bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
                            <CheckCircle2 className="w-7 h-7" />
                        </div>
                        <h3 className="text-[21px] font-medium text-white font-['Outfit'] leading-tight">
                            Reinstate {ticket?.user?.name || 'this user'}?
                        </h3>
                        <p className="text-[12px] text-[#8E8E93] font-['Jost'] leading-relaxed mt-2.5">
                            The account will become active again, its listings will be visible, and a reinstatement
                            notice will be emailed to the user. This ticket will be closed with the decision
                            recorded.
                        </p>
                        <div className="w-full space-y-2.5 mt-6">
                            <Button
                                type="button"
                                loading={deciding}
                                disabled={deciding}
                                onClick={handleConfirmDecision}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white border-none"
                            >
                                {deciding ? 'Saving decision...' : 'Confirm reinstatement'}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                disabled={deciding}
                                onClick={closeDecisionConfirm}
                                className="bg-transparent border border-white/70 text-white hover:bg-white/[0.06]"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                ) : (
                    <form
                        onSubmit={handleKeepSuspendedSubmit}
                        className="p-8 flex flex-col items-center text-center"
                    >
                        <img
                            src="/Assets/user_images/into.svg"
                            alt="Keep suspended"
                            className="w-[62px] h-[62px] object-contain mb-3"
                        />
                        <h3 className="text-[22px] font-medium text-white font-['Outfit'] leading-tight">
                            Keep {ticket?.user?.name || 'this user'} suspended?
                        </h3>
                        <p className="text-[12px] text-[#8E8E93] font-['Jost'] mt-2 mb-5 leading-relaxed">
                            They will remain signed out and can&apos;t post, comment or message. Their live posts
                            stay hidden. This ticket will be closed and the reason below will be emailed to the
                            user.
                        </p>

                        <div className="w-full text-left mb-4">
                            <label
                                htmlFor="keep-suspended-reason"
                                className="block text-[12px] text-white mb-1.5 font-['Jost']"
                            >
                                Reason <span className="text-rose-500">*</span>
                            </label>
                            <select
                                id="keep-suspended-reason"
                                required
                                value={keepReason}
                                onChange={(e) => setKeepReason(e.target.value)}
                                className="w-full h-[44px] px-3 rounded-[8px] bg-white text-[#111111] text-[13px] font-['Jost'] outline-none border border-white/20 cursor-pointer"
                            >
                                <option value="">Select Reason</option>
                                {suspensionReasons.map((reason) => (
                                    <option key={reason} value={reason}>
                                        {reason}
                                    </option>
                                ))}
                                {!suspensionReasons.includes('Other') && (
                                    <option value="Other">Other</option>
                                )}
                            </select>
                        </div>

                        {keepReason === 'Other' && (
                            <div className="w-full text-left mb-4">
                                <textarea
                                    rows={3}
                                    required
                                    value={keepCustomReason}
                                    onChange={(e) => setKeepCustomReason(e.target.value)}
                                    placeholder="Enter custom reason..."
                                    className="w-full p-3 rounded-[8px] bg-white text-[#111111] text-[13px] font-['Jost'] outline-none"
                                />
                            </div>
                        )}

                        <div className="w-full space-y-2.5 mt-1">
                            <Button
                                type="submit"
                                disabled={deciding}
                                className="w-full h-[44px] rounded-[8px] bg-[#46050D] hover:bg-[#5E0712] text-white text-[14px] font-medium font-['Jost'] border-none"
                            >
                                {deciding ? 'Saving...' : 'Keep suspended'}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                disabled={deciding}
                                onClick={closeDecisionConfirm}
                                className="w-full h-[44px] rounded-[8px] bg-transparent hover:bg-white/[0.06] text-white text-[14px] font-medium font-['Jost'] border border-white"
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>
        </>
    );
};

const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-[#EECF8F]" />
        <h4 className="text-[11px] uppercase tracking-wider text-[#8E8E93] font-['Jost'] font-medium">
            {title}
        </h4>
    </div>
);

const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-2.5 min-w-0">
        <Icon className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
        <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">{label}</p>
            <p className="text-[13px] text-stone-200 font-['Jost'] break-words mt-0.5">
                {value || '—'}
            </p>
        </div>
    </div>
);

const HistoryTimeline = ({ history = [] }) => {
    if (history.length === 0) {
        return (
            <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] px-5 py-10 text-center">
                <History className="w-6 h-6 text-[#8E8E93] mx-auto mb-2" />
                <p className="text-[12px] text-[#8E8E93] font-['Jost']">
                    No history recorded for this ticket.
                </p>
            </div>
        );
    }

    return (
        <section>
            <div className="flex items-center justify-between gap-3 mb-4">
                <SectionTitle icon={History} title={`Ticket history (${history.length})`} />
                <span className="text-[11px] text-[#8E8E93] font-['Jost']">Oldest to newest</span>
            </div>
            <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
                {history.map((item, index, arr) => {
                    const description = describeHistoryEntry(item);
                    const tone = HISTORY_TONES[item.action] || HISTORY_TONES.note_added;
                    const isLast = index === arr.length - 1;
                    const actor = item.admin_name
                        ? item.admin_name
                        : item.action === 'created'
                            ? 'Suspended user'
                            : 'System';

                    return (
                        <div key={item.id} className="flex gap-3">
                            <div className="flex flex-col items-center pt-1">
                                <span
                                    className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${tone}`}
                                >
                                    <Clock className="w-3.5 h-3.5" />
                                </span>
                                {!isLast && <span className="w-px flex-1 bg-white/[0.08] my-1" />}
                            </div>
                            <div className={`min-w-0 flex-1 ${isLast ? 'pb-1' : 'pb-5'}`}>
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <p className="text-[13px] text-white font-medium font-['Outfit']">
                                        {description.title}
                                    </p>
                                    <span className="text-[11px] text-[#8E8E93] font-['Jost'] whitespace-nowrap">
                                        {formatTicketDateTime(item.created_at)}
                                    </span>
                                </div>
                                {description.note && (
                                    <p className="text-[12px] text-stone-300 font-['Jost'] leading-relaxed mt-1.5 whitespace-pre-wrap break-words">
                                        {description.note}
                                    </p>
                                )}
                                <p className="text-[11px] text-[#8E8E93] font-['Jost'] mt-1.5">By {actor}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

const ClosedSummary = ({ ticket }) => {
    const decisionLabel =
        TICKET_DECISION_LABELS[ticket.decision] || 'Account status unchanged';

    return (
        <div className="px-5 py-4 border-t border-white/[0.06] bg-black/20 space-y-3">
            <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#EECF8F]" />
                    Resolution &amp; closure
                </span>
                <span
                    className={`inline-flex items-center h-[22px] px-2 rounded-full border text-[11px] font-medium font-['Outfit'] ${ticket.decision === 'reinstated'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : ticket.decision === 'kept_suspended'
                            ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                            : 'border-white/[0.12] bg-white/[0.04] text-stone-300'
                        }`}
                >
                    {decisionLabel}
                </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#8E8E93] font-['Jost']">
                <span>
                    Closed on{' '}
                    <span className="text-stone-200">{formatTicketDateTime(ticket.closed_at)}</span>
                </span>
                {ticket.closed_by_name && (
                    <span>
                        Closed by <span className="text-stone-200">{ticket.closed_by_name}</span>
                    </span>
                )}
            </div>
            <div className="pt-3 border-t border-white/[0.06]">
                <p className="text-[10px] uppercase tracking-wider text-[#8E8E93] font-['Jost'] mb-1.5">
                    Resolution note
                </p>
                <p className="text-[13px] text-stone-200 font-['Jost'] leading-relaxed whitespace-pre-wrap break-words">
                    {ticket.resolution_note || 'No resolution note recorded.'}
                </p>
            </div>
            <div className="flex items-start gap-2 pt-3 border-t border-white/[0.06] text-[11px] text-[#8E8E93] font-['Jost'] leading-relaxed">
                <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-stone-500" />
                <span>Closed tickets stay available for reference and cannot be edited or reopened.</span>
            </div>
        </div>
    );
};
