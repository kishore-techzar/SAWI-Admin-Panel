import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { Table } from '../../components/Table';
import { AccessDenied } from '../../components/AccessDenied';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supportTicketApi } from '../../api/supportTicket.api';
import { userApi } from '../../api/user.api';
import { SERVER_BASE_URL } from '../../api/axios';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TicketDetailsDrawer } from './TicketDetailsDrawer';
import { UserDetailsDrawer } from '../users/UserDetailsDrawer';
import {
    TICKET_FILTER_OPTIONS,
    formatTicketDate,
} from './ticketHelpers';

const EMPTY_COUNTS = {
    all: 0,
    open: 0,
    viewed: 0,
    resolved: 0,
    reinstated: 0,
    kept_suspended: 0,
    closed: 0,
};

const formatTime = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

export default function SupportTickets() {
    const navigate = useNavigate();
    const { hasPermission } = useAuth();
    const { showToast } = useToast();

    const canView =
        hasPermission('support_ticket.view') || hasPermission('support_ticket.manage');

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [tickets, setTickets] = useState([]);
    const [counts, setCounts] = useState(EMPTY_COUNTS);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });
    const [loading, setLoading] = useState(false);

    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [userDrawer, setUserDrawer] = useState({
        isOpen: false,
        user: null,
        loading: false,
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
            setCurrentPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchTickets = useCallback(
        async (page) => {
            try {
                setLoading(true);
                const params = {
                    page,
                    limit: 10,
                    status: statusFilter,
                    sort_by: sortBy,
                };
                if (debouncedSearch) params.search = debouncedSearch;

                const res = await supportTicketApi.getTickets(params);
                const data = res.data || {};
                const list = data.tickets || [];
                const meta = data.pagination || {};

                setTickets(list);
                setCounts({ ...EMPTY_COUNTS, ...(data.counts || {}) });
                setPagination({
                    total: meta.total ?? 0,
                    totalPages: meta.totalPages ?? 1,
                    limit: meta.limit ?? 10,
                });
                setCurrentPage(page);

                if (list.length === 0 && page > 1 && (meta.total ?? 0) > 0) {
                    setCurrentPage(page - 1);
                }
            } catch (err) {
                if (err.response?.status !== 403) {
                    showToast(err.response?.data?.error?.message || 'Failed to load support tickets', 'error');
                }
                setTickets([]);
            } finally {
                setLoading(false);
            }
        },
        [debouncedSearch, statusFilter, sortBy, showToast]
    );

    useEffect(() => {
        if (!canView) return;
        fetchTickets(currentPage);
    }, [canView, currentPage, fetchTickets]);

    const handleOpenUserDetails = async (userId, ticketUser = null) => {
        const fallbackUser = ticketUser
            ? {
                ...ticketUser,
                created_at: ticketUser.created_at || ticketUser.joined_at,
            }
            : null;

        setUserDrawer({ isOpen: true, user: fallbackUser, loading: true });
        try {
            const res = await userApi.getUserById(userId);
            setUserDrawer({ isOpen: true, user: res.data, loading: false });
        } catch (err) {
            const status = err.response?.status;
            if (fallbackUser) {
                setUserDrawer({ isOpen: true, user: fallbackUser, loading: false });
                if (status === 403) {
                    showToast(
                        'Full user details require View Users permission. Showing ticket user information.',
                        'info'
                    );
                } else {
                    showToast(
                        err.response?.data?.error?.message || 'Failed to load full user details',
                        'error'
                    );
                }
                return;
            }
            showToast(err.response?.data?.error?.message || 'Failed to load user details', 'error');
            setUserDrawer({ isOpen: false, user: null, loading: false });
        }
    };

    if (!canView) {
        return (
            <AccessDenied
                title="Support Tickets access denied"
                description="You do not have permission to view support tickets. Admin users need the View or Manage Support Tickets permission to access this module."
                permission="support_ticket.view or support_ticket.manage"
                onGoBack={() => navigate('/dashboard')}
            />
        );
    }

    const columns = [
        {
            key: 'ticket_reference',
            label: 'TICKET',
            className: 'w-[22%]',
            render: (row) => (
                <div className="flex flex-col min-w-0">
                    <span className="text-[13px] text-[#EECF8F] font-medium font-['Outfit'] whitespace-nowrap">
                        {row.ticket_reference}
                    </span>
                    <span className="text-[11px] text-[#8E8E93] font-['Jost'] truncate max-w-[190px]">
                        {row.subject || 'Support request'}
                    </span>
                </div>
            ),
        },
        {
            key: 'user',
            label: 'USER',
            className: 'w-[28%]',
            render: (row) => (
                <div className="flex items-center gap-3 min-w-0">
                    {row.user_avatar ? (
                        <img
                            src={
                                row.user_avatar.startsWith('http')
                                    ? row.user_avatar
                                    : `${SERVER_BASE_URL}${row.user_avatar}`
                            }
                            alt={row.user_name || 'User'}
                            referrerPolicy="no-referrer"
                            className="w-[36px] h-[36px] rounded-full object-cover border border-white/[0.08] shrink-0"
                        />
                    ) : (
                        <div className="w-[36px] h-[36px] rounded-full bg-gradient-to-br from-[#8C7A68] to-[#54483C] border border-white/[0.08] flex items-center justify-center text-white/90 text-[13px] font-medium shrink-0">
                            {(row.user_name || 'U').charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div className="flex flex-col min-w-0">
                        <span className="text-[13px] text-white font-medium font-['Outfit'] truncate">
                            {row.user_name || 'Unknown user'}
                        </span>
                        <span className="text-[12px] text-[#8E8E93] font-['Jost'] truncate">
                            {row.user_email}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'created_at',
            label: 'DATE RAISED',
            className: 'w-[20%]',
            render: (row) => (
                <div className="flex flex-col">
                    <span className="text-[13px] text-stone-200 font-['Jost']">
                        {formatTicketDate(row.created_at)}
                    </span>
                    <span className="text-[11px] text-[#8E8E93] font-['Jost']">
                        {formatTime(row.created_at)}
                    </span>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'STATUS',
            className: 'w-[16%]',
            render: (row) => (
                <TicketStatusBadge status={row.status} decision={row.decision} />
            ),
        },
        {
            key: 'actions',
            label: '',
            className: 'w-[14%] text-right',
            render: (row) => (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTicketId(row.id);
                    }}
                    className="inline-flex items-center gap-1.5 h-[32px] px-3.5 rounded-[8px] border border-white/[0.14] bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/[0.24] text-[12px] text-stone-200 font-['Jost'] transition-colors cursor-pointer"
                >
                    <Eye className="w-3.5 h-3.5" />
                    View
                </button>
            ),
        },
    ];

    return (
        <div className="w-full space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
                <div className="relative flex-1 w-full">
                    <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-stone-500">
                        <Search className="w-4 h-4" />
                    </div>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by user or ticket reference"
                        className="w-full h-[40px] pl-10 pr-4 rounded-[10px] bg-black/40 border border-white/[0.08] text-white placeholder:text-[13px] placeholder:text-[#8E8E93] text-[13px] font-['Jost'] outline-none focus:border-[#46050D] focus:ring-1 focus:ring-[#46050D] transition-colors"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="h-[40px] px-3.5 rounded-[10px] bg-[#121010] border border-white/[0.08] text-stone-300 text-[13px] font-['Jost'] outline-none focus:border-[#46050D] cursor-pointer"
                >
                    <option value="all">Status: All ({counts.all})</option>
                    {[
                        ...TICKET_FILTER_OPTIONS,
                        ...(counts.closed > 0
                            ? [{ value: 'closed', label: 'Closed' }]
                            : []),
                    ].map((option) => (
                        <option key={option.value} value={option.value}>
                            Status: {option.label} ({counts[option.value] ?? 0})
                        </option>
                    ))}
                </select>

                <select
                    value={sortBy}
                    onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="h-[40px] px-3.5 rounded-[10px] bg-[#121010] border border-white/[0.08] text-stone-300 text-[13px] font-['Jost'] outline-none focus:border-[#46050D] cursor-pointer"
                >
                    <option value="newest">Sort: Newest</option>
                    <option value="oldest">Sort: Oldest</option>
                </select>
            </div>

            <Table
                columns={columns}
                data={tickets}
                loading={loading}
                emptyMessage="No support tickets found"
                onRowClick={(row) => setSelectedTicketId(row.id)}
                pagination={{
                    currentPage,
                    totalPages: pagination.totalPages,
                    totalItems: pagination.total,
                    itemsPerPage: pagination.limit,
                    onPageChange: (newPage) => setCurrentPage(newPage),
                }}
            />

            <p className="text-[11px] text-[#8E8E93] font-['Jost'] px-1">
                Support tickets are raised by suspended users appealing their account status.
            </p>

            <TicketDetailsDrawer
                isOpen={Boolean(selectedTicketId)}
                ticketId={selectedTicketId}
                onClose={() => setSelectedTicketId(null)}
                onUpdated={() => fetchTickets(currentPage)}
                onOpenUser={handleOpenUserDetails}
            />

            <UserDetailsDrawer
                isOpen={userDrawer.isOpen}
                onClose={() => setUserDrawer({ isOpen: false, user: null, loading: false })}
                user={userDrawer.user}
                loading={userDrawer.loading}
                showActions={false}
                onViewAllPosts={(user) => {
                    setUserDrawer({ isOpen: false, user: null, loading: false });
                    setSelectedTicketId(null);
                    navigate(`/posts?search=${encodeURIComponent(user.email || user.name || '')}`);
                }}
            />
        </div>
    );
}
