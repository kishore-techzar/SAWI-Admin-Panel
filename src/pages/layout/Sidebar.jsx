import {
    ShoppingBag,
    LayoutDashboard,
    Home,
    Users,
    Tag,
    LayoutGrid,
    Flag,
    LogOut,
    X,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose, activeItem = 'Dashboard', setActiveItem, onLogoutClick }) {
    const { user } = useAuth();
    const handleNavClick = (name) => {
        if (setActiveItem) setActiveItem(name);
        if (onClose && window.innerWidth < 1024) {
            onClose();
        }
    };

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, hasBadge: false },
        { name: 'Users', icon: Users, hasBadge: false },
        { name: 'Posts', icon: Tag, hasBadge: false },
        { name: 'Categories', icon: LayoutGrid, hasBadge: false },
        { name: 'Reported Content', icon: Flag, hasBadge: true, badgeCount: 11 },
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

                            {/* <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#46050D] to-[#200206] p-0.5 flex items-center justify-center shadow-lg shadow-[#46050D]/30 border border-[#5a0711] transition-transform duration-300 group-hover:scale-105">
                                <div className="w-full h-full rounded-[14px] bg-[#170205] flex items-center justify-center">
                                    <ShoppingBag className="w-5 h-5 text-neutral-100" strokeWidth={2.2} />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-xl font-black tracking-wider text-white uppercase leading-none">
                                    SAWI
                                </h1>
                                <p className="text-[11px] text-stone-400 tracking-wide font-medium mt-0.5">
                                    Admin Panel
                                </p>
                            </div> */}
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

                <div className="p-2 border border-[#ffffff14] bg-[#0D0C0C] rounded-md m-5">
                    <div
                        onClick={onLogoutClick}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-[#1a0205] transition-all duration-200 cursor-pointer group"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-[var(--brand-primary)]/50 border border-[#660813] flex items-center justify-center flex-shrink-0 text-white text-xs font-bold shadow-inner group-hover:scale-105 transition-transform">
                                <Users className="w-4 h-4 text-stone-200" />
                            </div>
                            <div className="truncate">
                                <p className="text-[14px] font-medium text-white">{user?.name || 'Admin'}</p>
                                <p className="text-[12px] text-stone-400 truncate">{user?.email || 'admin@sawi.ae'}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onLogoutClick) onLogoutClick();
                            }}
                            title="Logout"
                            className="p-1.5 text-stone-400 hover:text-white hover:bg-[var(--brand-primary)]/40 rounded-lg transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
