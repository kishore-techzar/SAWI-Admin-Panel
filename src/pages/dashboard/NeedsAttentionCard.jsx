import { Bell, Flag, Shield, ChevronRight, ArrowRight } from 'lucide-react';

export default function NeedsAttentionCard() {
    const items = [
        {
            id: 1,
            title: 'Reported posts',
            count: 5,
            icon: Flag,
            iconBg: 'bg-[var(--brand-primary)]/40 border-[#6b0915] text-red-400',
        },
        {
            id: 2,
            title: 'Reported comments',
            count: 4,
            icon: Flag,
            iconBg: 'bg-[var(--brand-primary)]/40 border-[#6b0915] text-red-400',
        },
    ];

    return (
        <div className="rounded-2xl bg-[#130205]/30 border border-[#eecf8f38] md:border-[#ffffff14] p-5 lg:p-6 shadow-lg shadow-black/50 flex flex-col relative overflow-hidden transition-all duration-300  hover:border-[#eecf8f40] hover:shadow-xl hover:shadow-[var(--brand-primary)]/15 group">
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-[var(--brand-primary)]/30 rounded-full blur-2xl pointer-events-none group-hover:bg-[var(--brand-primary)]/50 transition-all duration-300" />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-3 pb-4 border-b border-[#eecf8f38] md:border-[#ffffff14] relative z-10 cursor-pointer">
                <div className="flex flex-col">
                    <h3 className="text-[18px] font-medium text-white">
                        Needs Attention
                    </h3>
                    <p className="text-[12px]">
                        Open reports by type
                    </p>
                </div>
                <button className="text-xs font-semibold text-stone-400 hover:text-white flex items-center gap-1 transition-all duration-200 group-hover:translate-x-0.5">
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* Items list */}
            <div className="relative z-10">
                {items.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 py-3 ${index !== items.length - 1
                                ? 'border-b border-[#2d040a]'
                                : ''
                                }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div
                                    className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${item.iconBg}`}
                                >
                                    <Icon className="w-4 h-4" />
                                </div>

                                <p className="text-[14px] text-white truncate">
                                    {item.title}
                                </p>
                            </div>

                            <div className="flex-shrink-0 flex items-center gap-3">
                                <span className="text-[18px] font-medium text-white">
                                    {item.count}
                                </span>
                                <ChevronRight className="w-4 h-4 text-stone-400" />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
