export default function StatCard({
    icon: Icon,
    watermarkIcon: WatermarkIcon,
    value,
    label,
    trend,
    trendLabel,
    isPositive = true,
}) {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-[#130205]/30 border border-[#eecf8f38] md:border-[#ffffff14] p-5 shadow-lg shadow-black/50 hover:border-[#eecf8f40] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#46050D]/20 group cursor-default">

            {/* Watermark */}
            {WatermarkIcon && (
                <div className="absolute -bottom-3 -right-3 text-[#ebce8d08] pointer-events-none transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                    <WatermarkIcon className="w-24 h-24" strokeWidth={1.4} />
                </div>
            )}

            <div className="relative z-10 flex items-start justify-between gap-3">

                <div className="flex flex-col min-w-0">

                    <p className="text-xs font-bold tracking-wide text-[#ACAEAF] uppercase">
                        {label}
                    </p>

                    <h3 className="text-[28px] font-medium text-white leading-tight mt-2">
                        {value}
                    </h3>

                    <div className="flex items-center gap-1 mt-2 text-xs">
                        <span
                            className={`tracking-wide ${isPositive
                                ? 'text-emerald-400'
                                : 'text-red-400'
                                }`}
                        >
                            {trend}
                        </span>
                        <span>
                            {trendLabel}
                        </span>
                    </div>

                </div>

                {/* Right Icon */}
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#46050D] to-[#250307] p-0.5 shadow-md flex-shrink-0 flex items-center justify-center border border-[#5c0812] transition-transform duration-300 group-hover:scale-110">

                    <div className="w-full h-full rounded-[10px] bg-[#180205] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-stone-100" strokeWidth={2.2} />
                    </div>

                </div>

            </div>
        </div>
    );
}
