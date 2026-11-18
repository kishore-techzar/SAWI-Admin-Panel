import { useState, useEffect, useRef } from 'react';
import { Bell, ChevronDown, Menu, User, Settings, LogOut } from 'lucide-react';
import { useAuth } from './../context/AuthContext';

export default function Header({
    onMenuClick,
    title = 'Dashboard',
    description = 'Overview of SAWI platform activity',
    onLogoutClick,
    actions = null,
}) {
    const { user } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const notificationRef = useRef(null);
    const profileRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setShowNotifications(false);
            }

            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setShowProfileMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const notifications = [
        { id: 1, title: 'New post flagged for spam', time: '5m ago', unread: true },
        { id: 2, title: 'High traffic alert on Electronics category', time: '20m ago', unread: true },
        { id: 3, title: 'Seller KYC pending verification', time: '1h ago', unread: true },
    ];

    return (
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 py-5 px-4 sm:px-6 lg:px-8 backdrop-blur-md border-b border-[#eecf8f38] md:border-[#ffffff14]">
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 rounded-xl text-stone-300 hover:text-white hover:bg-[#200306] border border-[#38050c] transition-all duration-200 active:scale-95 shrink-0"
                    aria-label="Open navigation menu"
                >
                    <Menu className="w-5 h-5" />
                </button>

                <div className="min-w-0">
                    <h1 className="text-[28px] sm:text-2xl font-medium text-white tracking-tight truncate transition-all duration-200 mb-1">
                        {title}
                    </h1>
                    <p className="text-[12px] sm:text-xs text-stone-400 truncate mt-0.5 transition-all duration-200 text-white">
                        {description}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 relative shrink-0">
                {actions && <div className="shrink-0">{actions}</div>}

                <div className="relative" ref={notificationRef}>
                    <button
                        onClick={() => {
                            setShowNotifications(!showNotifications);
                            setShowProfileMenu(false);
                        }}
                        className="relative p-2.5 rounded-full bg-[#180306] border border-[#38050c] text-stone-300 hover:text-white hover:border-[#5c0812] hover:bg-[#250308] transition-all duration-200 shadow-md active:scale-95 hover-bell-wiggle"
                        aria-label="Notifications"
                    >
                        <Bell className="w-4 h-4 transition-transform" />
                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[var(--brand-primary)] border border-[#6e0a15] text-[10px] text-white flex items-center justify-center font-bold shadow-md shadow-[var(--brand-primary)]/60 animate-pulse">
                            3
                        </span>
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-[#140205] border border-[var(--brand-primary)]/70 shadow-2xl p-4 z-50 transition-all duration-200 animate-in fade-in zoom-in-95">
                            <div className="flex items-center justify-between pb-3 border-b border-[#2d0409]">
                                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                                    Notifications (3)
                                </h4>
                                <button className="text-[11px] text-stone-300 hover:text-white font-medium transition-colors">
                                    Mark all read
                                </button>
                            </div>
                            <div className="mt-3 space-y-2">
                                {notifications.map((n) => (
                                    <div
                                        key={n.id}
                                        className="p-2.5 rounded-xl bg-[#1e0307] hover:bg-[#2b050b] border border-[#3d050c] transition-all duration-200 cursor-pointer hover:translate-x-1"
                                    >
                                        <p className="text-xs text-stone-100 font-medium">{n.title}</p>
                                        <span className="text-[10px] text-stone-400 mt-1 block">{n.time}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* <div className="relative" ref={profileRef}>
                    <button
                        onClick={() => {
                            setShowProfileMenu(!showProfileMenu);
                            setShowNotifications(false);
                        }}
                        className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-[#180306] border border-[#38050c] hover:border-[#5c0812] hover:bg-[#250308] transition-all duration-200 cursor-pointer shadow-md group active:scale-95"
                    >
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[var(--brand-primary)] to-[#6d0916] border border-[#850e1d]/40 text-white flex items-center justify-center text-xs font-bold shadow-inner group-hover:scale-105 transition-transform duration-200">
                            A
                        </div>
                        <span className="text-xs font-semibold text-stone-200 group-hover:text-white hidden sm:inline">
                            {user?.name || 'Admin'}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 text-stone-400 group-hover:text-stone-100 transition-transform duration-200" />
                    </button>

                    {showProfileMenu && (
                        <div className="absolute right-0 mt-3 w-52 rounded-2xl bg-[#140205] border border-[var(--brand-primary)]/70 shadow-2xl p-2 z-50 transition-all duration-200 animate-in fade-in zoom-in-95">
                            <div className="px-3 py-2 border-b border-[#2d0409] mb-1">
                                <p className="text-xs font-bold text-white">{user?.name || 'Super Admin'}</p>
                                <p className="text-[10px] text-stone-400">{user?.email || 'admin@sawi.ae'}</p>
                            </div>
                            <button className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-stone-300 hover:text-white hover:bg-[#250308] rounded-xl transition-all duration-150 hover:translate-x-1">
                                <User className="w-3.5 h-3.5 text-stone-400" />
                                <span>My Profile</span>
                            </button>
                            <div className="h-px bg-[#2d0409] my-1" />
                            <button
                                onClick={() => {
                                    setShowProfileMenu(false);
                                    setShowNotifications(false);

                                    if (onLogoutClick) {
                                        onLogoutClick();
                                    }
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-300 hover:text-white hover:bg-[#35040a] rounded-xl transition-all duration-150 font-medium hover:translate-x-1 cursor-pointer"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    )}
                </div> */}
            </div>
        </header>
    );
}
