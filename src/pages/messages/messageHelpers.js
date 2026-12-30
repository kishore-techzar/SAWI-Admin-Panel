export const formatTime = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const formatDayLabel = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
};

export const formatRelativeTime = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const diffMs = Math.max(0, now.getTime() - date.getTime());
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const formatPrice = (price, currency) => {
    const amount = Number(price);
    if (!Number.isFinite(amount)) return currency || '';
    return `${currency || 'AED'} ${amount.toLocaleString('en-US')}`;
};

export const initialsOf = (name) => {
    if (!name) return '?';
    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('');
};

export const formatPreview = (message) => {
    if (!message) return 'No messages yet';
    if (message.type === 'image') return message.is_mine ? 'You: Photo' : 'Photo';
    if (message.type === 'system') return message.text || 'System update';
    const text = message.text || '';
    return `${message.is_mine ? 'You: ' : ''}${text}`;
};

export const presenceLabel = (counterpart) => {
    if (!counterpart) return '';
    if (counterpart.is_active_now) return 'Active now';
    if (!counterpart.last_active_at) return 'Offline';
    return `Last active ${formatRelativeTime(counterpart.last_active_at)} ago`;
};
