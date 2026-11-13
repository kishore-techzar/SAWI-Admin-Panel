import { useState, useEffect } from 'react';
import { LayoutGrid, Car, Smartphone, Shirt, Home, MoreHorizontal } from 'lucide-react';

export default function CategoryDonutChart() {
    const [hoveredCategory, setHoveredCategory] = useState(null);
    const [isAnimated, setIsAnimated] = useState(false);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setIsAnimated(true);
        });

        return () => cancelAnimationFrame(frame);
    }, []);

    const categories = [
        {
            id: 'cars',
            label: 'Cars',
            percentage: '28.5%',
            pctNum: 28.5,
            icon: Car,
            color: '#8c0e1e',
            count: 916,
        },
        {
            id: 'mobiles',
            label: 'Mobiles',
            percentage: '22.3%',
            pctNum: 22.3,
            icon: Smartphone,
            color: '#6b0a16',
            count: 717,
        },
        {
            id: 'fashion',
            label: 'Fashion',
            percentage: '18.7%',
            pctNum: 18.7,
            icon: Shirt,
            color: '#b32438',
            count: 601,
        },
        {
            id: 'home',
            label: 'Home & Living',
            percentage: '15.6%',
            pctNum: 15.6,
            icon: Home,
            color: '#46050D',
            count: 501,
        },
        {
            id: 'others',
            label: 'Others',
            percentage: '14.9%',
            pctNum: 14.9,
            icon: MoreHorizontal,
            color: '#280308',
            count: 479,
        },
    ];

    // Donut geometry
    const radius = 62;
    const circumference = 2 * Math.PI * radius; // ≈ 389.557

    // Calculate cumulative offsets for SVG circle strokeDasharray
    let cumulativePct = 0;
    const segments = categories.map((cat) => {
        const strokeDasharray = `${(cat.pctNum / 100) * circumference} ${circumference}`;
        const strokeDashoffset = -((cumulativePct / 100) * circumference);
        cumulativePct += cat.pctNum;
        return {
            ...cat,
            strokeDasharray,
            strokeDashoffset,
        };
    });

    return (
        <div className="h-full rounded-2xl bg-[#130205]/30 border border-[#eecf8f38] md:border-[#ffffff14] p-5 lg:p-6 shadow-lg shadow-black/50 flex flex-col justify-between relative overflow-hidden transition-all duration-300  hover:border-[#eecf8f40]
        ] hover:shadow-xl hover:shadow-[var(--brand-primary)]/15 ">
            {/* Ambient glow in #46050D */}
            <div className="absolute top-1/2 right-0 w-40 h-40 bg-[var(--brand-primary)]/25 rounded-full blur-3xl pointer-events-none animate-ambient-glow" />

            {/* Header with animated live pulse dot */}
            <div className="flex items-center justify-between mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    {/* <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[#250307] flex items-center justify-center p-0.5 shadow-md border border-[#5c0812] transition-transform duration-200 hover:scale-105">
                        <div className="w-full h-full rounded-[10px] bg-[#180205] flex items-center justify-center">
                            <LayoutGrid className="w-4 h-4 text-stone-200" />
                        </div>
                    </div> */}
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-[18px] font-medium text-white">
                                Live Posts by Category
                            </h2>
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            </span>
                        </div>
                        <p className="text-[12px]">
                            Currently active listings
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-6 my-auto relative z-10">
                <div className="sm:col-span-6 flex justify-center items-center relative">
                    <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center group">
                        <svg
                            className="w-full h-full transform -rotate-90 overflow-visible"
                            viewBox="0 0 160 160"
                        >
                            <circle
                                cx="80"
                                cy="80"
                                r={radius}
                                fill="none"
                                stroke="#1d0307"
                                strokeWidth="20"
                            />
                            {segments.map((seg, index) => {
                                const isHovered = hoveredCategory === seg.id;

                                return (
                                    <circle
                                        key={seg.id}
                                        cx="80"
                                        cy="80"
                                        r={radius}
                                        fill="none"
                                        stroke={seg.color}
                                        strokeWidth={isHovered ? '24' : '20'}

                                        // Initial empty state -> animated full segment
                                        strokeDasharray={
                                            isAnimated
                                                ? seg.strokeDasharray
                                                : `0 ${circumference}`
                                        }

                                        strokeDashoffset={seg.strokeDashoffset}

                                        className="cursor-pointer"

                                        style={{
                                            filter: isHovered
                                                ? `drop-shadow(0 0 6px ${seg.color})`
                                                : 'none',

                                            transition: `
                    stroke-dasharray 1200ms cubic-bezier(0.22, 1, 0.36, 1),
                    stroke-width 300ms ease,
                    filter 300ms ease
                `,

                                            transitionDelay: isAnimated
                                                ? `${index * 120}ms`
                                                : '0ms',
                                        }}

                                        onMouseEnter={() => setHoveredCategory(seg.id)}
                                        onMouseLeave={() => setHoveredCategory(null)}
                                    />
                                );
                            })}

                            {/* Without animation */}
                            {/* {segments.map((seg) => {
                                const isHovered = hoveredCategory === seg.id;
                                return (
                                    <circle
                                        key={seg.id}
                                        cx="80"
                                        cy="80"
                                        r={radius}
                                        fill="none"
                                        stroke={seg.color}
                                        strokeWidth={isHovered ? '24' : '20'}
                                        strokeDasharray={seg.strokeDasharray}
                                        strokeDashoffset={seg.strokeDashoffset}
                                        className="transition-all duration-300 cursor-pointer"
                                        style={{
                                            filter: isHovered ? `drop-shadow(0 0 6px ${seg.color})` : 'none',
                                        }}
                                        onMouseEnter={() => setHoveredCategory(seg.id)}
                                        onMouseLeave={() => setHoveredCategory(null)}
                                    />
                                );
                            })} */}
                        </svg>

                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center transition-all duration-200">
                            <span className="text-2xl font-bold text-white tracking-tight transition-transform duration-200 group-hover:scale-105">
                                {hoveredCategory
                                    ? categories.find((c) => c.id === hoveredCategory)?.count.toLocaleString()
                                    : '1,420'}
                            </span>
                            <span className="text-[11px] text-stone-400 font-medium mt-0.5">
                                {hoveredCategory
                                    ? categories.find((c) => c.id === hoveredCategory)?.label
                                    : 'Total Posts'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="sm:col-span-6 space-y-2.5">
                    {categories.map((cat) => {
                        // const Icon = cat.icon;
                        const isHovered = hoveredCategory === cat.id;

                        return (
                            <div
                                key={cat.id}
                                onMouseEnter={() => setHoveredCategory(cat.id)}
                                onMouseLeave={() => setHoveredCategory(null)}
                                className={`flex items-center justify-between p-2 rounded-xl transition-all duration-200 cursor-pointer ${isHovered
                                    ? 'bg-[#220307] translate-x-1.5 border border-[var(--brand-primary)]/60 shadow-sm'
                                    : 'hover:bg-[#1a0205] border border-transparent'
                                    }`}
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div
                                        className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform duration-200"
                                        style={{
                                            backgroundColor: cat.color,
                                            transform: isHovered ? 'scale(1.3)' : 'scale(1)',
                                        }}
                                    />
                                    {/* <Icon
                                        className={`w-3.5 h-3.5 transition-colors ${isHovered ? 'text-white' : 'text-stone-400'
                                            }`}
                                    /> */}
                                    <span
                                        className={`text-xs truncate transition-colors ${isHovered ? 'text-white font-semibold' : 'text-stone-300 font-medium'
                                            }`}
                                    >
                                        {cat.label}
                                    </span>
                                </div>

                                <span
                                    className={`text-xs font-mono font-bold tracking-tight transition-colors ${isHovered ? 'text-white' : 'text-stone-200'
                                        }`}
                                >
                                    {cat.percentage}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
