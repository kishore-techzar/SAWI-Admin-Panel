import { Users, ArrowRight } from 'lucide-react';

export default function NewestMembersCard() {
    const members = [
        {
            id: 1,
            name: 'Ayesha Khan',
            email: 'ayesha@example.com',
            joined: 'Joined 2m ago',
        },
        {
            id: 2,
            name: 'Mohamed Ajmal',
            email: 'ajmal@example.com',
            joined: 'Joined 5m ago',
        },
        {
            id: 3,
            name: 'Sneha Reddy',
            email: 'sneha@example.com',
            joined: 'Joined 8m ago',
        },
        {
            id: 4,
            name: 'Arjun Kumar',
            email: 'arjun@example.com',
            joined: 'Joined 12m ago',
        },
    ];

    return (
        <div className="rounded-2xl bg-[#130205]/30 border border-[#ffffff14] p-5 lg:p-6 shadow-lg shadow-black/50 flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:border-[#46050D] hover:shadow-xl hover:shadow-[#46050D]/15 group">
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-[#46050D]/30 rounded-full blur-2xl pointer-events-none group-hover:bg-[#46050D]/50 transition-all duration-300" />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-5 relative z-10">
                <div className="flex items-center gap-2.5">
                    {/* <div className="w-8 h-8 rounded-lg bg-[#46050D]/40 border border-[#5c0812] flex items-center justify-center text-stone-200 shadow-sm">
                        <Users className="w-4 h-4 text-stone-200" />
                    </div> */}
                    <h3 className="text-[18px] font-medium text-white tracking-wide">
                        Newest Members
                    </h3>
                </div>
                <button className="text-xs font-semibold text-stone-400 hover:text-white flex items-center gap-1 transition-all duration-200 group-hover:translate-x-0.5">
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* Members List */}
            <div className="space-y-2.5 my-auto relative z-10">
                {members.map((member) => (
                    <div
                        key={member.id}
                        className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-[#1c0205] border border-transparent hover:border-[#46050D]/40 transition-all duration-200 hover:translate-x-1.5 cursor-pointer group/member"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-[#46050D]/50 border border-[#6b0915] flex items-center justify-center flex-shrink-0 text-stone-200 shadow-inner transition-transform duration-200 group-hover/member:scale-110">
                                <Users className="w-4 h-4" />
                            </div>
                            <div className="truncate">
                                <h4 className="text-[14px] font-bold text-white truncate group-hover/member:text-stone-100 transition-colors">
                                    {member.name}
                                </h4>
                                <p className="text-[12px] text-stone-400 truncate">
                                    {member.email}
                                </p>
                            </div>
                        </div>

                        <span className="text-[12px] text-stone-400 font-medium whitespace-nowrap group-hover/member:text-stone-200 transition-colors">
                            {member.joined}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
