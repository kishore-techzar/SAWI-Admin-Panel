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
        <div className="min-h-screen bg-[#000000] text-slate-100 font-sans selection:bg-[#46050D] selection:text-white flex overflow-x-hidden relative">
            <div className="fixed top-0 right-0 w-[550px] h-[450px] bg-gradient-to-b from-[#46050D]/40 via-[#300308]/20 to-transparent blur-[130px] pointer-events-none z-0 animate-ambient-glow" />
            <div className="fixed bottom-0 left-64 w-[450px] h-[400px] bg-gradient-to-t from-[#46050D]/30 to-transparent blur-[120px] pointer-events-none z-0" />

            <main className="flex-1 space-y-6 w-full mx-auto">
                <>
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

                    <section className="grid grid-cols-1 xl:grid-cols-12 items-stretch gap-5 sm:gap-6">
                        <div className="xl:col-span-7 min-w-0">
                            <MarketplaceChart />
                        </div>

                        <div className="xl:col-span-5 min-w-0">
                            <CategoryDonutChart />
                        </div>
                    </section>

                    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 pb-6">
                        <NeedsAttentionCard />
                        <RecentActivityCard />
                        <NewestMembersCard />
                    </section>
                </>
            </main>
        </div>
    );
}
