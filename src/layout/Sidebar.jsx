import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Tag,
    LayoutGrid,
    Flag,
    LifeBuoy,
    MessageSquare,
    LogOut,
    X,
    UserRound,
} from 'lucide-react';

import { useAuth } from './../context/AuthContext';
import { getImageUrl } from '../utils/image';
import { postApi } from '../api/post.api';
import { supportTicketApi } from '../api/supportTicket.api';

export default function Sidebar({ isOpen, onClose, activeItem = 'Dashboard', setActiveItem, onLogoutClick }) {
    const navigate = useNavigate();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [reportedCount, setReportedCount] = useState(0);
    const [pendingTicketsCount, setPendingTicketsCount] = useState(0);

    const { user, hasPermission } = useAuth();
    const canViewTickets =
        hasPermission('support_ticket.view') || hasPermission('support_ticket.manage');

    // Load badge counts once when the admin panel shell mounts.
    // Navigations no longer refetch them; real-time updates will come via socket/notifications.
    useEffect(() => {
        postApi.getAllPosts({ tab: 'reported', limit: 1 })
            .then((res) => {
                setReportedCount(Number(res.data?.counts?.reported || 0));
            })
            .catch(() => { });
    }, []);

    useEffect(() => {
        if (!canViewTickets) return undefined;
        let cancelled = false;
        supportTicketApi.getTickets({ status: 'open', limit: 1 })
            .then((res) => {
                if (!cancelled) {
                    setPendingTicketsCount(Number(res.data?.counts?.open || 0));
                }
            })
            .catch(() => { });
        return () => {
            cancelled = true;
        };
    }, [canViewTickets]);

    const routeMap = {
        Dashboard: '/dashboard',
        Users: '/users',
        Posts: '/posts',
        Categories: '/categories',
        'Reported Content': '/reported-content',
        'Support Tickets': '/support-tickets',
        Messages: '/messages',
    };

    const handleNavClick = (name) => {
        if (setActiveItem) setActiveItem(name);
        if (routeMap[name]) navigate(routeMap[name]);
        if (onClose && window.innerWidth < 1024) {
            onClose();
        }
    };

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, hasBadge: false },
        { name: 'Users', icon: Users, hasBadge: false },
        { name: 'Posts', icon: Tag, hasBadge: false },
        { name: 'Categories', icon: LayoutGrid, hasBadge: false },
        { name: 'Reported Content', icon: Flag, hasBadge: reportedCount > 0, badgeCount: reportedCount },
        ...(canViewTickets
            ? [{
                name: 'Support Tickets',
                icon: LifeBuoy,
                hasBadge: pendingTicketsCount > 0,
                badgeCount: pendingTicketsCount,
            }]
            : []),
        { name: 'Messages', icon: MessageSquare, hasBadge: false },
    ];

    return (
        <>
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                />
            )}

            <aside
                className={`fixed top-0 bottom-0 left-0 z-50 w-64 shadow-md border-r border-[#ffffff14] flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex flex-col flex-1 overflow-y-auto px-4 py-[34px] scrollbar-thin scrollbar-thumb-[#36040a]">
                    <div className="flex items-center justify-between mb-[44px] px-2">
                        <div className="flex items-center gap-3 group cursor-pointer">
                            <img
                                src="/Assets/Common_Images/sawi.svg"
                                alt="SAWI Logo"
                                className="w-[115px] h-[24px] object-contain select-none"
                            />
                        </div>

                        <button
                            onClick={onClose}
                            className="lg:hidden p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#220306] transition"
                            aria-label="Close sidebar"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="space-y-1.5">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeItem === item.name;

                            return (
                                <button
                                    key={item.name}
                                    onClick={() => handleNavClick(item.name)}
                                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group
                                        focus:outline-none focus-visible:outline-none focus-visible:ring-0 ${isActive
                                            ? 'bg-gradient-to-r from-[#46050D] via-[#3d040b] to-[#260307] text-white border border-[#5c0812] shadow-md shadow-[var(--brand-primary)]/30 font-semibold translate-x-0.5'
                                            : 'border border-transparent text-stone-300/90 hover:text-white hover:bg-[#1c0205] hover:translate-x-1'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon
                                            className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-stone-400 group-hover:text-stone-200'
                                                }`}
                                            strokeWidth={isActive ? 2.3 : 1.9}
                                        />
                                        <span>{item.name}</span>
                                    </div>

                                    {item.hasBadge && (
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${isActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-[var(--brand-primary)] border border-[#610712] text-white'
                                                }`}
                                        >
                                            {item.badgeCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="relative m-5">

                    {showProfileMenu && (
                        <div className="absolute bottom-full left-0 right-0 mb-2 p-2 rounded-xl border border-[#ffffff20] bg-[#0D0C0C] shadow-xl shadow-black/40 z-[60]">

                            <button
                                type="button"
                                onClick={() => {
                                    setShowProfileMenu(false);
                                    if (onClose && window.innerWidth < 1024) onClose();
                                    navigate('/profile');
                                }}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs text-stone-300 hover:text-white hover:bg-[#ffffff0a] transition-all"
                            >
                                <UserRound className="w-4 h-4" />
                                <span>My Profile</span>
                            </button>
                        </div>
                    )}

                    <div className="p-2 border border-[#ffffff14] bg-[#0D0C0C] rounded-md">
                        <div className="w-full p-2 rounded-xl hover:bg-[#1a0205] transition-all flex items-center gap-3">

                            <button
                                type="button"
                                onClick={() => setShowProfileMenu(prev => !prev)}
                                className="flex items-center gap-3 min-w-0 flex-1 text-left"
                            >
                                <div className="w-9 h-9 rounded-full bg-[var(--brand-primary)]/50 border border-[#660813] flex items-center justify-center flex-shrink-0 overflow-hidden">
                                    {getImageUrl(user?.profile_image || user?.avatar_url, user?._updatedAt) ? (
                                        <img
                                            key={user?._updatedAt || user?.profile_image}
                                            src={getImageUrl(user?.profile_image || user?.avatar_url, user?._updatedAt)}
                                            alt={user?.name || 'Admin'}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <Users className="w-4 h-4 text-stone-200" />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-[14px] font-medium text-white truncate">
                                        {user?.name || 'Admin'}
                                    </p>
                                    <p className="text-[12px] text-stone-400 truncate">
                                        {user?.email || ''}
                                    </p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={onLogoutClick}
                                title="Logout"
                                className="p-1.5 flex-shrink-0 text-stone-400 hover:text-white hover:bg-[var(--brand-primary)]/40 rounded-lg transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>

                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
