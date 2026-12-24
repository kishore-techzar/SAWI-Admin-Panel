export const TICKET_FILTER_OPTIONS = [
    { value: 'open', label: 'Open' },
    { value: 'viewed', label: 'Viewed' },
    { value: 'reinstated', label: 'Reinstated' },
    { value: 'kept_suspended', label: 'Kept Suspended' },
];

export const TICKET_STATUS_LABELS = {
    open: 'Open',
    viewed: 'Viewed',
    resolved: 'Resolved',
    closed: 'Closed',
    reinstated: 'Reinstated',
    kept_suspended: 'Kept Suspended',
};

export const TICKET_DECISION_LABELS = {
    reinstated: 'Account reinstated',
    kept_suspended: 'Account kept suspended',
};

export const ticketDisplayStatus = (status, decision) => {
    if (status === 'closed' && decision === 'reinstated') return 'reinstated';
    if (status === 'closed' && decision === 'kept_suspended') return 'kept_suspended';
    return status || 'closed';
};

export const ticketStatusLabel = (status) =>
    TICKET_STATUS_LABELS[status] || (status ? status.replace(/_/g, ' ') : '—');

export const formatTicketDateTime = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const formatTicketDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};
