export const TICKET_STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

export const TICKET_STATUS_LABELS = TICKET_STATUS_OPTIONS.reduce((map, item) => {
  map[item.value] = item.label;
  return map;
}, {});

// Progress-only statuses handled in the drawer. Final closure happens via the appeal decision.
export const TICKET_PROGRESS_OPTIONS = TICKET_STATUS_OPTIONS.filter((option) =>
  ['open', 'in_progress'].includes(option.value)
);

export const TICKET_DECISION_LABELS = {
  reinstated: 'Account reinstated',
  kept_suspended: 'Account kept suspended',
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
