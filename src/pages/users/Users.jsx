import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, MoreVertical, BadgeCheck } from 'lucide-react';
import { Table } from '../../components/Table';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { Button } from '../../components/Button';
import { useToast } from '../../context/ToastContext';
import { userApi } from '../../api/user.api';
import { SERVER_BASE_URL } from '../../api/axios';
import { UserDetailsDrawer } from './UserDetailsDrawer';

export default function Users() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });
    const [loading, setLoading] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [menuPos, setMenuPos] = useState({ top: 0, right: 0, openUp: false });
    const menuRef = useRef(null);

    useEffect(() => {
        if (openMenuId === null) return;
        const close = () => setOpenMenuId(null);
        const onMouseDown = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) close();
        };
        document.addEventListener('mousedown', onMouseDown);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [openMenuId]);
    const [viewModal, setViewModal] = useState({ isOpen: false, user: null, loading: false });
    const [suspendModal, setSuspendModal] = useState({
        isOpen: false,
        user: null,
        reason: '',
        customReason: '',
        loading: false,
    });
    const [suspensionReasons, setSuspensionReasons] = useState([]);

    useEffect(() => {
        userApi.getSuspensionReasons()
            .then((res) => {
                if (res.success && Array.isArray(res.data)) {
                    setSuspensionReasons(res.data);
                } else if (res.success && Array.isArray(res.data?.reasons)) {
                    setSuspensionReasons(res.data.reasons);
                }
            })
            .catch(() => { });
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const params = { page: currentPage, limit: 10 };
            if (searchTerm) params.search = searchTerm;
            if (statusFilter !== 'All') params.status = statusFilter.toLowerCase();

            const res = await userApi.getUsers(params);
            if (res.success && res.data?.users) {
                setUsers(res.data.users);
                if (res.data.pagination) {
                    setPagination({
                        total: res.data.pagination.total ?? res.data.users.length,
                        totalPages: res.data.pagination.totalPages ?? 1,
                        limit: res.data.pagination.limit ?? 10,
                    });
                }
            }
        } catch (err) {
            console.error('Failed to fetch users:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [currentPage, searchTerm, statusFilter]);

    const filteredUsers = users;

    // Table Column Definitions
    const columns = [
        {
            key: 'user',
            label: 'USER',
            className: 'w-[26%]',
            render: (row) => (
                <div className="flex items-center gap-3">
                    {/* Avatar Image or Initial Fallback */}
                    {row.avatar_url ? (
                        <img
                            src={row.avatar_url.startsWith('http') ? row.avatar_url : `${SERVER_BASE_URL}${row.avatar_url}`}
                            referrerPolicy="no-referrer"
                            alt={row.name}
                            className="w-[38px] h-[38px] rounded-full object-cover shrink-0 border border-white/[0.08]"
                        />
                    ) : (
                        <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-[#8C7A68] to-[#54483C] flex items-center justify-center text-white/90 text-sm font-medium shrink-0 border border-white/[0.08] shadow-inner">
                            {row.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                    )}
                    <div className="flex flex-col">
                        <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white font-['Outfit']">
                            {row.name}
                            {row.profile_completed_at && (
                                <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" title="Profile Completed" />
                            )}
                        </span>
                        <span className="text-[12px] text-[#8E8E93] font-['Jost']">
                            {row.email}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'phone',
            label: 'PHONE',
            className: 'w-[14%]',
            render: (row) => (
                <span className="text-[13px] text-stone-300 font-['Jost']">
                    {row.phone || '—'}
                </span>
            ),
        },
        {
            key: 'login_via',
            label: 'LOGIN VIA',
            className: 'w-[10%]',
            render: (row) => {
                const provider = row.auth_provider === 'google' ? 'Google' : row.auth_provider === 'apple' ? 'Apple' : 'Email';
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-white/[0.1] bg-white/[0.04] text-stone-300 font-['Jost']">
                        {provider}
                    </span>
                );
            },
        },
        {
            key: 'joined',
            label: 'JOINED',
            className: 'w-[12%]',
            render: (row) => (
                <span className="text-[13px] text-[#8E8E93] font-['Jost']">
                    {row.created_at
                        ? new Date(row.created_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                        })
                        : '—'}
                </span>
            ),
        },
        {
            key: 'location',
            label: 'LOCATION',
            className: 'w-[14%]',
            render: (row) => (
                <span className="text-[13px] text-stone-300 font-['Jost']">
                    {row.area_name || row.emirate || '—'}
                </span>
            ),
        },
        {
            key: 'posts',
            label: 'POSTS',
            className: 'w-[14%]',
            render: (row) => (
                <span className="text-[13px] text-stone-300 font-['Jost']">
                    <span className="text-white">{row.live_posts_count ?? 0} live</span>
                    <span className="text-[#8E8E93] mx-1.5">·</span>
                    <span className="text-stone-400">{row.sold_posts_count ?? 0} sold</span>
                </span>
            ),
        },
        {
            key: 'reviews',
            label: 'REVIEWS',
            className: 'w-[10%]',
            render: (row) => (
                <span className="text-[13px] text-stone-300 font-['Jost']">
                    {row.rating ? (
                        <>
                            <span className="text-white font-medium">{row.rating}</span>
                            <span className="text-[#8E8E93] ml-1">({row.reviewsCount})</span>
                        </>
                    ) : (
                        <span className="text-[#8E8E93]">No reviews</span>
                    )}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'STATUS',
            className: 'w-[8%]',
            render: (row) => (
                <Badge
                    status={
                        row.status
                            ? row.status.charAt(0).toUpperCase() + row.status.slice(1)
                            : 'Active'
                    }
                />
            ),
        },

        {
            key: 'actions',
            label: '',
            className: 'w-[48px] text-right',
            render: (row) => (
                <div className="relative inline-block text-left">
                    {/* 3 Dots Button */}
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (openMenuId === row.id) {
                                setOpenMenuId(null);
                                return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const MENU_HEIGHT = 110;
                            const openUp = window.innerHeight - rect.bottom < MENU_HEIGHT + 16;
                            setMenuPos({
                                top: openUp ? rect.top - 8 : rect.bottom + 8,
                                right: window.innerWidth - rect.right,
                                openUp,
                            });
                            setOpenMenuId(row.id);
                        }}
                        className="p-1.5 rounded-[8px] border border-white/[0.08] hover:border-white/[0.2] bg-white/[0.02] hover:bg-white/[0.06] text-stone-400 hover:text-white transition-all cursor-pointer"
                    >
                        <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Dropdown Menu */}
                    {openMenuId === row.id && createPortal(
                        <div
                            ref={menuRef}
                            style={{
                                position: 'fixed',
                                top: menuPos.top,
                                right: menuPos.right,
                                transform: menuPos.openUp ? 'translateY(-100%)' : 'none',
                            }}
                            className="w-44 rounded-[12px] bg-[#1C1C1E] border border-white/[0.1] shadow-2xl z-[1000] py-1.5 text-left"
                        >
                            <button
                                type="button"
                                onClick={async () => {
                                    setOpenMenuId(null);
                                    setViewModal({ isOpen: true, user: null, loading: true });
                                    try {
                                        const res = await userApi.getUserById(row.id);
                                        if (res.success) {
                                            setViewModal({ isOpen: true, user: res.data, loading: false });
                                        }
                                    } catch (err) {
                                        showToast(err.response?.data?.error?.message || 'Failed to load user details', 'error');
                                        setViewModal({ isOpen: false, user: null, loading: false });
                                    }
                                }}
                                className="w-full px-4 py-2 text-[13px] text-stone-200 hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                            >
                                View Details
                            </button>

                            {row.status === 'suspended' ? (
                                <button
                                    type="button"
                                    onClick={async () => {
                                        setOpenMenuId(null);
                                        try {
                                            await userApi.reinstateUser(row.id);
                                            showToast('User reinstated successfully', 'success');
                                            fetchUsers();
                                        } catch (err) {
                                            showToast(err.response?.data?.error?.message || 'Failed to reinstate user', 'error');
                                        }
                                    }}
                                    className="w-full px-4 py-2 text-[13px] text-emerald-400 hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                                >
                                    Reinstate User
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpenMenuId(null);
                                        setSuspendModal({ isOpen: true, user: row, reason: '', loading: false });
                                    }}
                                    className="w-full px-4 py-2 text-[13px] text-rose-400 hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                                >
                                    Suspend User
                                </button>
                            )}
                        </div>,
                        document.body
                    )}
                </div>
            ),
        },
    ];

    return (
        <div className="w-full space-y-4">


            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                {/* Search Input Box */}
                <div className="relative flex-1 w-full">
                    <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-stone-500">
                        <Search className="w-4 h-4" />
                    </div>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name, email or phone"
                        className="w-full h-[40px] pl-10 pr-4 rounded-[10px] bg-black/40 border border-white/[0.08] text-white placeholder:text-[13px] placeholder:text-[#8E8E93] text-[13px] font-['Jost'] outline-none focus:border-[#46050D] focus:ring-1 focus:ring-[#46050D] transition-colors"
                    />
                </div>

                {/* Status Dropdown */}
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="h-[40px] px-3.5 rounded-[10px] bg-[#121010] border border-white/[0.08] text-stone-300 text-[13px] font-['Jost'] outline-none focus:border-[#46050D] cursor-pointer"
                >
                    <option value="All">Status: All</option>
                    <option value="Active">Status: Active</option>
                    <option value="Suspended">Status: Suspended</option>
                </select>

                {/* Sort Dropdown */}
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
                    <option value="name_asc">Sort: Name A-Z</option>
                </select>
            </div>

            {/* Reusable Common Table Component with Built-in Pagination */}
            <Table
                columns={columns}
                data={filteredUsers}
                onRowClick={async (row) => {
                    setViewModal({ isOpen: true, user: null, loading: true });
                    try {
                        const res = await userApi.getUserById(row.id);
                        if (res.success) {
                            setViewModal({ isOpen: true, user: res.data, loading: false });
                        }
                    } catch (err) {
                        showToast(err.response?.data?.error?.message || 'Failed to load user details', 'error');
                        setViewModal({ isOpen: false, user: null, loading: false });
                    }
                }}
                pagination={{
                    currentPage,
                    totalPages: pagination.totalPages,
                    totalItems: pagination.total,
                    itemsPerPage: pagination.limit,
                    onPageChange: (newPage) => setCurrentPage(newPage),
                }}
            />

            <UserDetailsDrawer
                isOpen={viewModal.isOpen}
                onClose={() => setViewModal({ isOpen: false, user: null, loading: false })}
                user={viewModal.user}
                loading={viewModal.loading}
                onViewAllPosts={(u) => {
                    setViewModal({ isOpen: false, user: null, loading: false });
                    navigate(`/posts?search=${encodeURIComponent(u.email || u.name || '')}`);
                }}
                onSuspendClick={(user) => {
                    setViewModal({ isOpen: false, user: null, loading: false });
                    setSuspendModal({ isOpen: true, user, reason: '', loading: false });
                }}
                onReinstateClick={async (userId) => {
                    setViewModal({ isOpen: false, user: null, loading: false });
                    try {
                        await userApi.reinstateUser(userId);
                        showToast('User reinstated successfully', 'success');
                        fetchUsers();
                    } catch (err) {
                        showToast(err.response?.data?.error?.message || 'Failed to reinstate user', 'error');
                    }
                }}
            />

            <Modal
                isOpen={suspendModal.isOpen}
                onClose={() => setSuspendModal({ isOpen: false, user: null, reason: '', customReason: '', loading: false })}
                maxWidth="max-w-[425px]"
            >
                <form
                    onSubmit={async (e) => {
                        e.preventDefault();
                        if (!suspendModal.reason) {
                            return showToast('Please select a reason for suspension', 'error');
                        }
                        if (suspendModal.reason === 'Other' && !suspendModal.customReason.trim()) {
                            return showToast('Please enter a custom reason', 'error');
                        }
                        setSuspendModal((prev) => ({ ...prev, loading: true }));
                        try {
                            const payload = { reason: suspendModal.reason };
                            if (suspendModal.reason === 'Other') {
                                payload.customReason = suspendModal.customReason.trim();
                            }
                            await userApi.suspendUser(suspendModal.user.id, payload);
                            showToast('User suspended successfully', 'success');
                            setSuspendModal({ isOpen: false, user: null, reason: '', customReason: '', loading: false });
                            fetchUsers();
                        } catch (err) {
                            showToast(err.response?.data?.error?.message || 'Failed to suspend user', 'error');
                            setSuspendModal((prev) => ({ ...prev, loading: false }));
                        }
                    }}
                    className="p-8 flex flex-col items-center text-center"
                >
                    {/* Top Warning/Ban Icon (62x62) */}
                    <img
                        src="/Assets/user_images/into.svg"
                        alt="Suspend"
                        className="w-[62px] h-[62px] object-contain mb-3"
                    />

                    {/* Title */}
                    <h3 className="text-[22px] font-medium text-white font-['Outfit'] leading-tight">
                        Suspend {suspendModal.user?.name}?
                    </h3>

                    {/* Subtitle */}
                    <p className="text-[12px] text-[#8E8E93] font-['Jost'] mt-2 mb-5 leading-relaxed">
                        They will be signed out and can&apos;t post, comment or message. Their live posts are hidden until you reinstate them, and the reason below will be emailed to the user.
                    </p>

                    {/* Reason Dropdown (White bg, 44px height, 8px radius) */}
                    <div className="w-full text-left mb-4">
                        <label className="block text-[12px] text-white mb-1.5 font-['Jost']">
                            Reason <span className="text-rose-500">*</span>
                        </label>
                        <select
                            required
                            value={suspendModal.reason}
                            onChange={(e) => setSuspendModal((prev) => ({ ...prev, reason: e.target.value }))}
                            className="w-full h-[44px] px-3 rounded-[8px] bg-white text-[#111111] text-[13px] font-['Jost'] outline-none border border-white/20 cursor-pointer"
                        >
                            <option value="">Select Reason</option>
                            {suspensionReasons.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                            {!suspensionReasons.includes('Other') && (
                                <option value="Other">Other</option>
                            )}
                        </select>
                    </div>

                    {/* Custom Reason Textarea if 'Other' */}
                    {suspendModal.reason === 'Other' && (
                        <div className="w-full text-left mb-4">
                            <textarea
                                rows={3}
                                required
                                value={suspendModal.customReason}
                                onChange={(e) => setSuspendModal((prev) => ({ ...prev, customReason: e.target.value }))}
                                placeholder="Enter custom reason..."
                                className="w-full p-3 rounded-[8px] bg-white text-[#111111] text-[13px] font-['Jost'] outline-none"
                            />
                        </div>
                    )}

                    {/* Stacked Full-Width Buttons */}
                    <div className="w-full space-y-2.5 mt-1">
                        <Button
                            type="submit"
                            disabled={suspendModal.loading}
                            className="w-full h-[44px] rounded-[8px] bg-[#46050D] hover:bg-[#5E0712] text-white text-[14px] font-medium font-['Jost'] border-none"
                        >
                            {suspendModal.loading ? 'Suspending...' : 'Suspend'}
                        </Button>

                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setSuspendModal({ isOpen: false, user: null, reason: '', customReason: '', loading: false })}
                            className="w-full h-[44px] rounded-[8px] bg-transparent hover:bg-white/[0.06] text-white text-[14px] font-medium font-['Jost'] border border-white"
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

