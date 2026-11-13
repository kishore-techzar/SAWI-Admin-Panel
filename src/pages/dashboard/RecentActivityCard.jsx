import { Zap, User, Flag, Check, ArrowRight } from 'lucide-react';

export default function RecentActivityCard() {
    const activities = [
        {
            id: 1,
            title: 'New user registered',
            detail: 'Ayesha Khan',
            time: '2 min ago',
            icon: User,
            dotColor: 'bg-[#8c0e1e] border-[#b01529]',
        },
        {
            id: 2,
            title: 'New post published',
            detail: 'iPhone 15 Pro for sale',
            time: '5 min ago',
            icon: Flag,
            dotColor: 'bg-[var(--brand-primary)] border-[#6d0916]',
        },
        {
            id: 3,
            title: 'Post marked as sold',
            detail: 'Dining Table',
            time: '10 min ago',
            icon: Check,
            dotColor: 'bg-emerald-500 border-emerald-400',
        },
        {
            id: 4,
            title: 'Report submitted',
            detail: 'Suspicious account',
            time: '15 min ago',
            icon: Flag,
            dotColor: 'bg-[#a81326] border-[#cf1a32]',
        },
    ];

    return (
        <div className="rounded-2xl bg-[#130205]/30 border border-[#eecf8f38] md:border-[#ffffff14] p-5 lg:p-6 shadow-lg shadow-black/50 flex flex-col justify-between relative overflow-hidden transition-all duration-300  hover:border-[#eecf8f40] hover:shadow-xl hover:shadow-[var(--brand-primary)]/15 group">
            {/* Background glow in var(--brand-primary) */}
            <div className="absolute top-0 right-0 w-28 h-28 bg-[var(--brand-primary)]/30 rounded-full blur-2xl pointer-events-none group-hover:bg-[var(--brand-primary)]/50 transition-all duration-300" />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-3 pb-4 border-b border-[#eecf8f38] md:border-[#ffffff14] relative z-10 cursor-pointer">
                <div className="flex flex-col">
                    {/* <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)]/40 border border-[#5c0812] flex items-center justify-center text-stone-200 shadow-sm">
                        <Zap className="w-4 h-4 text-stone-200" />
                    </div> */}
                    <h3 className="text-[18px] font-medium text-white">
                        Recent Activity
                    </h3>
                    <p className="text-[12px]">
                        Latest actions across the platform
                    </p>
                </div>
                <button className="text-xs font-semibold text-stone-400 hover:text-white flex items-center gap-1 transition-all duration-200 group-hover:translate-x-0.5">
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </button>
            </div>

            <div className="relative pl-6 space-y-4 my-auto relative z-10">
                <div className="absolute left-[3px] top-2 bottom-2 w-0.5 bg-[var(--brand-primary)]/60" />

                {activities.map((act) => {
                    const Icon = act.icon;
                    return (
                        <div
                            key={act.id}
                            className="relative flex items-start gap-3 p-1.5 -ml-1.5 rounded-xl hover:bg-[#1c0206] transition-all duration-200 hover:translate-x-1 cursor-default group/item"
                        >
                            <div
                                className={`absolute -left-6 top-2 w-4.5 h-4.5 rounded-full flex items-center justify-center border shadow-md transition-transform duration-200 group-hover/item:scale-125 ${act.dotColor}`}
                            >
                                <Icon className="w-2.5 h-2.5 text-white" strokeWidth={2.5} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h4 className="text-[14px] font-medium text-white leading-tight group-hover/item:text-stone-100 transition-colors">
                                    {act.title}
                                </h4>
                                <p className="text-[12px] text-stone-400 mt-0.5">
                                    <span className="text-stone-300 font-medium">{act.detail}</span>
                                    <span className="mx-1.5 text-stone-600">•</span>
                                    <span>{act.time}</span>
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
