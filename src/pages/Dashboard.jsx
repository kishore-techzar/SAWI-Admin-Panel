import { useState } from 'react';
import {
    Users,
    FileText,
    Flag,
    LayoutGrid,
    Check,
    Calendar,
    ChevronDown,
    Tag,
} from 'lucide-react';
import Sidebar from './layout/Sidebar';
import Header from './layout/Header';
import StatCard from './dashboard/components/StatCard';
import MarketplaceChart from './dashboard/components/MarketplaceChart';
import CategoryDonutChart from './dashboard/components/CategoryDonutChart';
import NeedsAttentionCard from './dashboard/components/NeedsAttentionCard';
import RecentActivityCard from './dashboard/components/RecentActivityCard';
import NewestMembersCard from './dashboard/components/NewestMembersCard';
import { LogoutModal } from '../components/LogoutModal';

const pageMetadata = {
    'Dashboard': {
        title: 'Dashboard',
        description: 'Overview of SAWI platform activity',
    },
    'Users': {
        title: 'Users Management',
        description: 'Manage users, sellers, and buyers on SAWI platform',
    },
    'Posts': {
        title: 'Posts Management',
        description: 'Review, approve, and manage marketplace listings',
    },
    'Categories': {
        title: 'Categories',
        description: 'Manage marketplace categories and item hierarchies',
    },
    'Reported Content': {
        title: 'Reported Content',
        description: 'Review flagged posts, reports, and moderation queue',
    },
    'Sold Posts': {
        title: 'Sold Posts',
        description: 'Overview of completed orders and sold listings',
    },
    'Settings': {
        title: 'Settings',
        description: 'System configurations and admin platform preferences',
    },
    'Analytics': {
        title: 'Analytics',
        description: 'Detailed performance metrics, traffic, and revenue insights',
    },
    'Reports': {
        title: 'Reports',
        description: 'Generate and export administrative and activity reports',
    },
    'Logout': {
        title: 'Logout',
        description: 'Sign out from SAWI Admin Portal',
    },
};

export default function Dashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeNavItem, setActiveNavItem] = useState('Dashboard');
    const [dateRange, setDateRange] = useState('Last 30 Days');
    const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const dateRangeOptions = [
        'Today',
        'Last 7 Days',
        'Last 30 Days',
        'Last 90 Days',
        'Year to Date',
    ];

    // Current page metadata dynamically selected from activeNavItem
    const currentMeta = pageMetadata[activeNavItem] || {
        title: activeNavItem,
        description: `Manage and view ${activeNavItem.toLowerCase()} on SAWI platform`,
    };

    const handleNavSelect = (item) => {
        if (item === 'Logout') {
            setShowLogoutModal(true);
        } else {
            setActiveNavItem(item);
        }
    };

    return (
        <div className="min-h-screen bg-[#000000] text-slate-100 font-sans selection:bg-[#46050D] selection:text-white flex overflow-x-hidden relative">
            {/* Background ambient lighting effects based on #46050D */}
            <div className="fixed top-0 right-0 w-[550px] h-[450px] bg-gradient-to-b from-[#46050D]/40 via-[#300308]/20 to-transparent blur-[130px] pointer-events-none z-0 animate-ambient-glow" />
            <div className="fixed bottom-0 left-64 w-[450px] h-[400px] bg-gradient-to-t from-[#46050D]/30 to-transparent blur-[120px] pointer-events-none z-0" />

            {/* Sidebar Navigation */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                activeItem={activeNavItem}
                setActiveItem={handleNavSelect}
                onLogoutClick={() => setShowLogoutModal(true)}
            />

            {/* Main Content Layout */}
            <div className="flex-1 lg:pl-64 flex flex-col min-w-0 z-10">
                {/* Top Sticky Header with Dynamic Title & Description */}
                <Header
                    onMenuClick={() => setSidebarOpen(true)}
                    title={currentMeta.title}
                    description={currentMeta.description}
                    onLogoutClick={() => setShowLogoutModal(true)}
                />

                {/* Dashboard View Body */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
                    {/* Top Action Bar with Date Range Selector */}
                    <div className="flex items-center justify-end">
                        <div className="relative self-start sm:self-auto">
                            <button
                                onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
                                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#160205] border border-[#33040a] hover:border-[#520710] hover:bg-[#200306] text-xs font-semibold text-white transition-all duration-200 shadow-md active:scale-95 cursor-pointer"
                            >
                                <Calendar className="w-3.5 h-3.5 text-stone-300" />
                                <span>{dateRange}</span>
                                <ChevronDown
                                    className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${isDateMenuOpen ? 'rotate-180' : ''
                                        }`}
                                />
                            </button>

                            {/* Date Menu Popup */}
                            {isDateMenuOpen && (
                                <div className="absolute right-0 mt-2 w-44 rounded-xl bg-[#140205] border border-[#46050D]/70 shadow-2xl p-1.5 z-40 transition-all duration-200 animate-in fade-in zoom-in-95">
                                    {dateRangeOptions.map((opt) => (
                                        <button
                                            key={opt}
                                            onClick={() => {
                                                setDateRange(opt);
                                                setIsDateMenuOpen(false);
                                            }}
                                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${dateRange === opt
                                                ? 'bg-[#46050D] text-white font-semibold border border-[#6b0915]'
                                                : 'text-stone-300 hover:text-white hover:bg-[#220306]'
                                                }`}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Section Switcher: Dashboard View vs Other Sections */}
                    {activeNavItem === 'Dashboard' ? (
                        <>
                            {/* 1. Metric / Stat Cards Grid (4 Columns) */}
                            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                                <StatCard
                                    icon={Users}
                                    watermarkIcon={Users}
                                    value="12,480"
                                    label="Total Users"
                                    trend="↑ +312"
                                    trendLabel="this week"
                                    isPositive={true}
                                />
                                <StatCard
                                    icon={FileText}
                                    watermarkIcon={FileText}
                                    value="3,214"
                                    label="Live Posts"
                                    trend="↑ +148"
                                    trendLabel="this week"
                                    isPositive={true}
                                />
                                <StatCard
                                    icon={Check}
                                    watermarkIcon={Check}
                                    value="8,902"
                                    label="Sold Posts"
                                    trend="↑ +8.7%"
                                    trendLabel="this week"
                                    isPositive={true}
                                />
                                <StatCard
                                    icon={Flag}
                                    watermarkIcon={Flag}
                                    value="11"
                                    label="Reported Content"
                                    trend=""
                                    trendLabel="Needs Review"
                                    isPositive={false}
                                />
                            </section>

                            <section className="grid grid-cols-1 xl:grid-cols-12 items-stretch gap-5 sm:gap-6">
                                {/* Marketplace Performance */}
                                <div className="xl:col-span-7 min-w-0">
                                    <MarketplaceChart />
                                </div>

                                {/* Category Donut Chart */}
                                <div className="xl:col-span-5 min-w-0">
                                    <CategoryDonutChart />
                                </div>
                            </section>

                            {/* 3. Bottom Actionable Cards Grid (3 Columns) */}
                            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 pb-6">
                                <NeedsAttentionCard />
                                <RecentActivityCard />
                                <NewestMembersCard />
                            </section>
                        </>
                    ) : (
                        <section className="rounded-2xl bg-[#130205]/95 border border-[#30040a] p-8 sm:p-14 text-center shadow-lg relative overflow-hidden transition-all duration-300">
                            <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#46050D]/20 rounded-full blur-3xl pointer-events-none" />
                            <div className="max-w-md mx-auto relative z-10 flex flex-col items-center">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#46050D] to-[#200206] border border-[#5c0812] flex items-center justify-center mb-5 text-white shadow-xl shadow-[#46050D]/40">
                                    {activeNavItem === 'Users' && <Users className="w-8 h-8 text-stone-100" />}
                                    {activeNavItem === 'Posts' && <Tag className="w-8 h-8 text-stone-100" />}
                                    {activeNavItem === 'Categories' && <LayoutGrid className="w-8 h-8 text-stone-100" />}
                                    {activeNavItem === 'Reported Content' && <Flag className="w-8 h-8 text-red-400" />}
                                    {!['Users', 'Posts', 'Categories', 'Reported Content'].includes(activeNavItem) && (
                                        <Users className="w-8 h-8 text-stone-100" />
                                    )}
                                </div>
                                <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
                                    {currentMeta.title}
                                </h2>
                                <p className="text-sm text-stone-400 mb-6">
                                    {currentMeta.description}
                                </p>
                                <div>
                                    <button
                                        onClick={() => setActiveNavItem('Dashboard')}
                                        className="px-5 py-2.5 rounded-xl bg-[#46050D] hover:bg-[#600713] text-white text-xs font-semibold shadow-md shadow-[#46050D]/40 border border-[#700a16] transition-all duration-200 active:scale-95 cursor-pointer"
                                    >
                                        Back to Dashboard
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}
                </main>
            </div>

            {/* Reusable Logout Confirmation Modal */}
            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
            />
        </div>
    );
}
