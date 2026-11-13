import { useState } from 'react';
import {
    Users,
    FileText,
    Flag,
    Check,
    Calendar,
    ChevronDown,
} from 'lucide-react';
import StatCard from './dashboard/StatCard';
import MarketplaceChart from './dashboard/MarketplaceChart';
import CategoryDonutChart from './dashboard/CategoryDonutChart';
import NeedsAttentionCard from './dashboard/NeedsAttentionCard';
import RecentActivityCard from './dashboard/RecentActivityCard';
import NewestMembersCard from './dashboard/NewestMembersCard';

export default function Dashboard() {
    const [dateRange, setDateRange] = useState('Last 30 Days');
    const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);

    const dateRangeOptions = [
        'Today',
        'Last 7 Days',
        'Last 30 Days',
        'Last 90 Days',
        'Year to Date',
    ];

    return (
        <div className="space-y-6 w-full mx-auto">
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
                            className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
                                isDateMenuOpen ? 'rotate-180' : ''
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
                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
                                        dateRange === opt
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
                    label="Open Reports"
                    trend=""
                    trendLabel="Needs Review"
                    isPositive={false}
                />
            </section>

            {/* 2. Charts Section */}
            <section className="grid grid-cols-1 xl:grid-cols-12 items-stretch gap-5 sm:gap-6">
                <div className="xl:col-span-7 min-w-0">
                    <MarketplaceChart />
                </div>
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
        </div>
    );
}
