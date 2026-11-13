import { useState, useEffect } from 'react';
import { BarChart2 } from 'lucide-react';

export default function MarketplaceChart() {
    const [activeRange, setActiveRange] = useState('30D');
    const [hoveredIndex, setHoveredIndex] = useState(null);

    const CHART_COLORS = {
        users: '#EECF8F',
        posts: '#8b0e1e',
    };

    const datasets = {
        '7D': {
            labels: ['Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29', 'Nov 30'],
            users: [5200, 5400, 5100, 5800, 6100, 6300, 6500],
            posts: [3100, 3300, 3000, 3600, 3900, 4200, 4800],
        },
        '30D': {
            labels: ['Nov 01', 'Nov 07', 'Nov 14', 'Nov 21', 'Nov 30'],
            users: [2100, 3850, 4520, 5340, 6520],
            posts: [1250, 2010, 2840, 3180, 4810],
        },
        '90D': {
            labels: ['Sep', 'Oct 01', 'Oct 15', 'Nov 01', 'Nov 15', 'Nov 30'],
            users: [1100, 2400, 3500, 4200, 5400, 6520],
            posts: [800, 1500, 2100, 2900, 3600, 4810],
        },
    };

    const currentData = datasets[activeRange];
    const maxVal = 8000;
    const chartHeight = 220;
    const chartWidth = 560;
    const paddingLeft = 45;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 35;

    const innerWidth = chartWidth - paddingLeft - paddingRight;
    const innerHeight = chartHeight - paddingTop - paddingBottom;

    const [animateChart, setAnimateChart] = useState(false);

    useEffect(() => {
        const timer = requestAnimationFrame(() => {
            setAnimateChart(true);
        });

        return () => cancelAnimationFrame(timer);
    }, []);

    const getCoordinates = (values) => {
        const step = innerWidth / (values.length - 1);
        return values.map((val, i) => {
            const x = paddingLeft + i * step;
            const y = paddingTop + innerHeight - (val / maxVal) * innerHeight;
            return { x, y, val };
        });
    };

    const userCoords = getCoordinates(currentData.users);
    const postCoords = getCoordinates(currentData.posts);

    const createSmoothPath = (points) => {
        if (!points.length) return '';
        let d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i === 0 ? 0 : i - 1];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = points[i + 2] || p2;

            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;

            d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
        }
        return d;
    };

    const userLinePath = createSmoothPath(userCoords);
    const postLinePath = createSmoothPath(postCoords);

    const userAreaPath = `${userLinePath} L ${userCoords[userCoords.length - 1].x} ${paddingTop + innerHeight
        } L ${userCoords[0].x} ${paddingTop + innerHeight} Z`;

    const postAreaPath = `${postLinePath} L ${postCoords[postCoords.length - 1].x} ${paddingTop + innerHeight
        } L ${postCoords[0].x} ${paddingTop + innerHeight} Z`;

    const yTicks = [
        { label: '8k', val: 8000 },
        { label: '6k', val: 6000 },
        { label: '4k', val: 4000 },
        { label: '2k', val: 2000 },
        { label: '0', val: 0 },
    ];

    return (
        <div className=" h-full rounded-2xl bg-[#130205]/30 border border-[#eecf8f38] md:border-[#ffffff14] p-5 lg:p-6 shadow-lg shadow-black/50 flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:border-[#eecf8f40] hover:shadow-xl hover:shadow-[var(--brand-primary)]/15">
            <div className="absolute top-0 right-1/4 w-48 h-48 bg-[var(--brand-primary)]/20 rounded-full blur-3xl pointer-events-none animate-ambient-glow" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 relative z-10">
                <div className="flex items-center gap-3">
                    <div>
                        <h2 className="text-[18px] font-medium text-white">
                            Marketplace Performance
                        </h2>
                        <p className="text-[12px]">
                            Overview of users and posts activity
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="flex items-center bg-[#1c0306] border border-[#36050c] rounded-lg p-0.5 text-xs font-semibold">
                        {['7D', '30D', '90D'].map((range) => (
                            <button
                                key={range}
                                onClick={() => {
                                    setActiveRange(range);
                                    setHoveredIndex(null);
                                }}
                                className={`px-3 py-1 rounded-md transition-all duration-200 ${activeRange === range
                                    ? 'bg-[var(--brand-primary)] text-white shadow-sm border border-[#660813]'
                                    : 'text-stone-400 hover:text-white hover:bg-[#250308]'
                                    }`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-4 text-xs font-medium text-stone-300">

                        <div className="flex items-center gap-1.5">
                            <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: CHART_COLORS.users }}
                            />
                            <span className="text-[11px] text-stone-300">Users</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: CHART_COLORS.posts }}
                            />
                            <span className="text-[11px] text-stone-300">Posts</span>
                        </div>

                    </div>
                </div>
            </div>

            <div className="relative w-full aspect-[2.4/1] min-h-[220px]">
                <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full h-full overflow-visible"
                    preserveAspectRatio="none"
                >
                    <defs>
                        <style>
                            {`
        .chart-line {
            stroke-dasharray: 1000;
            stroke-dashoffset: 1000;
            transition: stroke-dashoffset 1.8s ease-in-out;
        }

        .chart-line.animate {
            stroke-dashoffset: 0;
        }

        .chart-area {
            opacity: 0;
            transition: opacity 1.5s ease-in-out 0.8s;
        }

        .chart-area.animate {
            opacity: 1;
        }
    `}
                        </style>
                        {/* Users gradient fill based on var(--brand-primary) */}
                        <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--brand-primary)" stopOpacity="0.45" />
                            <stop offset="70%" stopColor="var(--brand-primary)" stopOpacity="0.10" />
                            <stop offset="100%" stopColor="var(--brand-primary)" stopOpacity="0" />
                        </linearGradient>

                        {/* Posts gradient fill */}
                        <linearGradient id="postGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#d65a6b" stopOpacity="0.30" />
                            <stop offset="70%" stopColor="#d65a6b" stopOpacity="0.05" />
                            <stop offset="100%" stopColor="#d65a6b" stopOpacity="0" />
                        </linearGradient>

                        {/* Glowing filter */}
                        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                    </defs>

                    {/* Horizontal Grid lines and Y-axis labels */}
                    {yTicks.map((tick) => {
                        const y = paddingTop + innerHeight - (tick.val / maxVal) * innerHeight;
                        return (
                            <g key={tick.label}>
                                <text
                                    x={paddingLeft - 10}
                                    y={y + 3}
                                    textAnchor="end"
                                    className="text-[10px] fill-stone-500 font-mono font-medium"
                                >
                                    {tick.label}
                                </text>
                                <line
                                    x1={paddingLeft}
                                    y1={y}
                                    x2={chartWidth - paddingRight}
                                    y2={y}
                                    stroke="#260307"
                                    strokeWidth="1"
                                    strokeDasharray={tick.val === 0 ? 'none' : '3 3'}
                                />
                            </g>
                        );
                    })}

                    {/* back shadow path */}

                    {/* <path
                        d={userAreaPath}
                        fill="url(#userGradient)"
                        className={`chart-area ${animateChart ? 'animate' : ''}`}
                    />

                    <path
                        d={postAreaPath}
                        fill="url(#postGradient)"
                        className={`chart-area ${animateChart ? 'animate' : ''}`}
                    /> */}

                    <path
                        d={userLinePath}
                        fill="none"
                        stroke={CHART_COLORS.users}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        className={`chart-line ${animateChart ? 'animate' : ''}`}
                        pathLength="1000"
                    />
                    <path
                        d={postLinePath}
                        fill="none"
                        stroke={CHART_COLORS.posts}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        className={`chart-line ${animateChart ? 'animate' : ''}`}
                        pathLength="1000"
                    />

                    {hoveredIndex !== null && (
                        <line
                            x1={userCoords[hoveredIndex].x}
                            y1={paddingTop}
                            x2={userCoords[hoveredIndex].x}
                            y2={paddingTop + innerHeight}
                            stroke="#8b0e1e"
                            strokeWidth="1.2"
                            strokeDasharray="4 4"
                            opacity="0.8"
                        />
                    )}

                    {/* Data Points on Users line */}
                    {userCoords.map((pt, idx) => (
                        <g
                            key={`user-pt-${idx}`}
                            className="cursor-pointer group/dot"
                            onMouseEnter={() => setHoveredIndex(idx)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            {hoveredIndex === idx && (
                                <circle
                                    cx={pt.x}
                                    cy={pt.y}
                                    r="10"
                                    fill="var(--brand-primary)"
                                    opacity="0.4"
                                    className="animate-pulse"
                                />
                            )}
                            <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={hoveredIndex === idx ? 6 : 4}
                                fill="#ffffff"
                                stroke={CHART_COLORS.users}
                                strokeWidth={hoveredIndex === idx ? 3.5 : 2.5}
                                className="transition-all duration-200"
                            />
                        </g>
                    ))}

                    {/* Data Points on Posts line */}
                    {postCoords.map((pt, idx) => (
                        <g
                            key={`post-pt-${idx}`}
                            className="cursor-pointer group/dot"
                            onMouseEnter={() => setHoveredIndex(idx)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            {hoveredIndex === idx && (
                                <circle
                                    cx={pt.x}
                                    cy={pt.y}
                                    r="10"
                                    fill="#d65a6b"
                                    opacity="0.4"
                                    className="animate-pulse"
                                />
                            )}
                            <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={hoveredIndex === idx ? 6 : 4}
                                fill="#ffffff"
                                stroke={CHART_COLORS.posts}
                                strokeWidth={hoveredIndex === idx ? 3.5 : 2.5}
                                className="transition-all duration-200"
                            />
                        </g>
                    ))}

                    {/* X-axis date labels */}
                    {currentData.labels.map((lbl, idx) => {
                        const x = userCoords[idx]?.x || 0;
                        return (
                            <text
                                key={lbl}
                                x={x}
                                y={chartHeight - 8}
                                textAnchor="middle"
                                className={`text-[10px] font-mono transition-colors duration-200 ${hoveredIndex === idx
                                    ? 'fill-white font-bold'
                                    : 'fill-stone-500 font-medium'
                                    }`}
                            >
                                {lbl}
                            </text>
                        );
                    })}
                </svg>

                {/* Hover Tooltip Popup */}
                {hoveredIndex !== null && (
                    <div
                        className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 bg-[#170205] border border-[#520710] rounded-xl px-3.5 py-2 shadow-2xl text-xs backdrop-blur-md transition-all duration-150 animate-in fade-in zoom-in-95"
                        style={{
                            left: `${(userCoords[hoveredIndex].x / chartWidth) * 100}%`,
                            top: `${Math.min(userCoords[hoveredIndex].y, postCoords[hoveredIndex].y) - 10}px`,
                        }}
                    >
                        <p className="text-[10px] font-bold text-stone-300 uppercase tracking-wider mb-1">
                            {currentData.labels[hoveredIndex]}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-white">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS.users }} />
                            <span className="text-stone-400">Users:</span>
                            <span className="font-bold">{currentData.users[hoveredIndex].toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-white mt-0.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS.posts }} />
                            <span className="text-stone-400">Posts:</span>
                            <span className="font-bold">{currentData.posts[hoveredIndex].toLocaleString()}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
