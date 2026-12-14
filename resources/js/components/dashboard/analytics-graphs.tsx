import { useEffect, useRef, useState } from 'react';
import { Activity, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

export type DistributionItem = {
    label: string;
    count: number;
};

export type MpiIndicator = {
    key: string;
    label: string;
    triggered_count: number;
    censored_count: number;
    censored_contribution: number;
};

export type MpiSummary = {
    assessed_submissions: number;
    poor_submissions: number;
    headcount_ratio: number;
    intensity: number;
    mpi: number;
    indicators: MpiIndicator[];
};

export type BarangayBreakdownItem = {
    id: number;
    name: string;
    code: string;
    total_youth: number;
    high_priority: number;
    moderate_priority: number;
    low_priority: number;
};

type AnalyticsGraphsProps = {
    priorityDistribution: DistributionItem[];
    monthlySubmissions: DistributionItem[];
    mpiSummary: MpiSummary;
    ageDistribution?: {
        age_15_17: number;
        age_18_30: number;
    };
    topBarangays?: BarangayBreakdownItem[];
};

type SliceData = {
    label: string;
    count: number;
    percentage: string;
    color: string;
    startAngle: number;
    endAngle: number;
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad),
    };
}

function buildPieSlicePath(
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number,
): string {
    const sweep = endAngle - startAngle;
    if (sweep >= 359.99) {
        return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
    }
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = sweep <= 180 ? '0' : '1';
    return [
        'M',
        cx,
        cy,
        'L',
        start.x.toFixed(2),
        start.y.toFixed(2),
        'A',
        r,
        r,
        0,
        largeArc,
        0,
        end.x.toFixed(2),
        end.y.toFixed(2),
        'Z',
    ].join(' ');
}

function buildSmoothSplinePath(pts: Array<{ x: number; y: number }>): string {
    if (pts.length === 0) {
        return '';
    }
    if (pts.length === 1) {
        return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    }

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cpX = (p0.x + p1.x) / 2;
        d += ` C ${cpX.toFixed(1)} ${p0.y.toFixed(1)}, ${cpX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
}

function buildSlices(
    items: Array<{ label: string; count: number; color: string }>,
): SliceData[] {
    const total = items.reduce((sum, item) => sum + item.count, 0);
    if (total === 0) {
        return items.map((item) => ({
            ...item,
            percentage: '0%',
            startAngle: 0,
            endAngle: 0,
        }));
    }

    let currentAngle = 0;
    return items.map((item) => {
        const sweep = (item.count / total) * 360;
        const slice: SliceData = {
            ...item,
            percentage: `${Math.round((item.count / total) * 100)}%`,
            startAngle: currentAngle,
            endAngle: currentAngle + sweep,
        };
        currentAngle += sweep;
        return slice;
    });
}

const PRIORITY_PALETTE: Record<string, string> = {
    'High Priority': '#294D9C',
    'Moderate Priority': '#f59e0b',
    'Low Priority': '#60a5fa',
};

export function AnalyticsGraphs({
    priorityDistribution,
    monthlySubmissions,
    mpiSummary,
    ageDistribution,
}: AnalyticsGraphsProps) {
    const [hoveredPie, setHoveredPie] = useState<SliceData | null>(null);
    const [hoveredDonut, setHoveredDonut] = useState<SliceData | null>(null);
    const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
    const [chartView, setChartView] = useState<'spline' | 'bars'>('spline');
    const [panelPhase, setPanelPhase] = useState<'in' | 'out'>('in');
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    function switchChartView(nextView: 'spline' | 'bars') {
        if (nextView === chartView) {
            return;
        }
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }
        setPanelPhase('out');
        timerRef.current = window.setTimeout(() => {
            setChartView(nextView);
            setPanelPhase('in');
        }, 380);
    }

    const totalSubmissions = priorityDistribution.reduce((sum, item) => sum + item.count, 0);
    const currentMonthCount = monthlySubmissions[monthlySubmissions.length - 1]?.count ?? 0;
    const previousMonthCount = monthlySubmissions[monthlySubmissions.length - 2]?.count ?? 0;

    // 1. Spline Chart geometry
    const monthlyMax = Math.max(...monthlySubmissions.map((m) => m.count), 4);
    const yTicks = [
        monthlyMax,
        Math.round(monthlyMax * 0.75),
        Math.round(monthlyMax * 0.5),
        Math.round(monthlyMax * 0.25),
        0,
    ];
    const svgW = 460;
    const svgH = 190;
    const padL = 34;
    const padR = 14;
    const padT = 14;
    const padB = 16;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;

    const currentPoints = monthlySubmissions.map((item, idx) => {
        const x =
            monthlySubmissions.length > 1
                ? padL + (idx / (monthlySubmissions.length - 1)) * plotW
                : padL + plotW / 2;
        const y = padT + plotH - (item.count / monthlyMax) * plotH;
        return { x, y, ...item };
    });

    const baselinePoints = monthlySubmissions.map((item, idx) => {
        const prevVal = idx > 0 ? monthlySubmissions[idx - 1].count : item.count;
        const x =
            monthlySubmissions.length > 1
                ? padL + (idx / (monthlySubmissions.length - 1)) * plotW
                : padL + plotW / 2;
        const y = padT + plotH - (prevVal / monthlyMax) * plotH;
        return { x, y };
    });

    const primarySpline = buildSmoothSplinePath(currentPoints);
    const comparisonSpline = buildSmoothSplinePath(baselinePoints);

    // 2. Pie Chart data (Priority Distribution)
    const pieSlices = buildSlices(
        priorityDistribution.map((item) => ({
            label: item.label,
            count: item.count,
            color: PRIORITY_PALETTE[item.label] ?? '#294D9C',
        })),
    );
    const pieTotal = pieSlices.reduce((s, item) => s + item.count, 0);

    // 3. Donut Chart data (Age Brackets or MPI Poor vs Non-Poor)
    const donutSource = ageDistribution
        ? [
              { label: 'Ages 15–17', count: ageDistribution.age_15_17, color: '#294D9C' },
              { label: 'Ages 18–30', count: ageDistribution.age_18_30, color: '#f59e0b' },
          ]
        : [
              {
                  label: 'MPI Poor',
                  count: mpiSummary.poor_submissions,
                  color: '#294D9C',
              },
              {
                  label: 'Non-Poor',
                  count: Math.max(
                      mpiSummary.assessed_submissions - mpiSummary.poor_submissions,
                      0,
                  ),
                  color: '#60a5fa',
              },
          ];

    const donutSlices = buildSlices(donutSource);
    const donutTotal = donutSlices.reduce((s, item) => s + item.count, 0);
    const donutRadius = 52;
    const donutCirc = 2 * Math.PI * donutRadius;
    let donutOffset = 0;

    return (
        <section
            className="grid gap-6 lg:grid-cols-12"
            aria-label="Analytics overview graphs"
        >
            {/* Left Card (6 cols): Smooth Curved Spline Line Chart */}
            <Card
                className="dash-float-up min-w-0 border-border/80 bg-card shadow-xs lg:col-span-6"
                style={{ animationDelay: '100ms' }}
            >
                <CardHeader className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#294D9C]/10 text-[#294D9C]">
                            <TrendingUp className="size-4" />
                        </span>
                        <div>
                            <CardTitle className="text-base font-semibold">
                                Submissions Report
                            </CardTitle>
                            <CardDescription className="text-xs">
                                6-month intake trend &amp; prior-month comparison
                            </CardDescription>
                        </div>
                    </div>
                    <div
                        className="inline-flex rounded-lg border bg-muted/50 p-0.5 text-xs"
                        role="group"
                        aria-label="Chart view toggle"
                    >
                        <button
                            type="button"
                            onClick={() => switchChartView('spline')}
                            className={`rounded-md px-2.5 py-1 font-medium transition-colors duration-300 ${
                                chartView === 'spline'
                                    ? 'bg-card text-[#294D9C] shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            Line
                        </button>
                        <button
                            type="button"
                            onClick={() => switchChartView('bars')}
                            className={`rounded-md px-2.5 py-1 font-medium transition-colors duration-300 ${
                                chartView === 'bars'
                                    ? 'bg-card text-[#294D9C] shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            Bars
                        </button>
                    </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                        <div>
                            <p className="text-xl font-bold text-[#294D9C] tabular-nums">
                                {currentMonthCount}
                            </p>
                            <p className="text-xs text-muted-foreground">This Month</p>
                        </div>
                        <div className="h-8 w-px border-r border-dashed border-border" />
                        <div>
                            <p className="text-xl font-bold text-slate-600 tabular-nums">
                                {previousMonthCount}
                            </p>
                            <p className="text-xs text-muted-foreground">Last Month</p>
                        </div>
                        <div className="h-8 w-px border-r border-dashed border-border" />
                        <div>
                            <p className="text-xl font-bold text-foreground tabular-nums">
                                {totalSubmissions}
                            </p>
                            <p className="text-xs text-muted-foreground">Total Profiles</p>
                        </div>
                    </div>

                    <div className={panelPhase === 'out' ? 'dash-panel-out' : 'dash-panel-in'}>
                        {chartView === 'spline' ? (
                            <div className="flex flex-col gap-2">
                                <svg
                                    viewBox={`0 0 ${svgW} ${svgH}`}
                                    className="h-48 w-full overflow-visible"
                                    role="img"
                                    aria-label="Submissions spline chart"
                                >
                                    {yTicks.map((tick, idx) => {
                                        const yPos = padT + (idx / (yTicks.length - 1)) * plotH;
                                        return (
                                            <g key={`${tick}-${idx}`}>
                                                <line
                                                    x1={padL}
                                                    x2={svgW - padR}
                                                    y1={yPos}
                                                    y2={yPos}
                                                    stroke="currentColor"
                                                    strokeDasharray="3 4"
                                                    className="text-border"
                                                />
                                                <text
                                                    x={padL - 8}
                                                    y={yPos + 3}
                                                    textAnchor="end"
                                                    className="fill-muted-foreground text-[10px] tabular-nums"
                                                >
                                                    {tick}
                                                </text>
                                            </g>
                                        );
                                    })}

                                    {comparisonSpline && (
                                        <path
                                            d={comparisonSpline}
                                            fill="none"
                                            stroke="#94a3b8"
                                            strokeWidth="2"
                                            strokeDasharray="4 4"
                                            strokeLinecap="round"
                                            opacity="0.7"
                                        />
                                    )}

                                    {primarySpline && (
                                        <path
                                            d={primarySpline}
                                            fill="none"
                                            stroke="#294D9C"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                        />
                                    )}

                                    {currentPoints.map((pt, idx) => {
                                        const active = hoveredMonth === idx;
                                        return (
                                            <g
                                                key={pt.label}
                                                onMouseEnter={() => setHoveredMonth(idx)}
                                                onMouseLeave={() => setHoveredMonth(null)}
                                                className="cursor-pointer"
                                            >
                                                <circle
                                                    cx={pt.x}
                                                    cy={pt.y}
                                                    r={active ? 6 : 3.5}
                                                    fill={active ? '#294D9C' : '#ffffff'}
                                                    stroke="#294D9C"
                                                    strokeWidth="2"
                                                    className="transition-all duration-300"
                                                />
                                                {active && (
                                                    <g>
                                                        <rect
                                                            x={pt.x - 24}
                                                            y={Math.max(pt.y - 30, 2)}
                                                            width="48"
                                                            height="20"
                                                            rx="5"
                                                            fill="#0f172a"
                                                            opacity="0.9"
                                                        />
                                                        <text
                                                            x={pt.x}
                                                            y={Math.max(pt.y - 16, 15)}
                                                            textAnchor="middle"
                                                            className="fill-white text-[10px] font-semibold tabular-nums"
                                                        >
                                                            {pt.label}: {pt.count}
                                                        </text>
                                                    </g>
                                                )}
                                            </g>
                                        );
                                    })}
                                </svg>
                                <div className="flex justify-between pl-8 pr-3 text-xs text-muted-foreground">
                                    {monthlySubmissions.map((item, idx) => (
                                        <span
                                            key={item.label}
                                            className={`transition-colors duration-300 ${
                                                hoveredMonth === idx
                                                    ? 'font-semibold text-[#294D9C]'
                                                    : ''
                                            }`}
                                        >
                                            {item.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div
                                className="flex h-52 items-end gap-3 pt-4"
                                role="img"
                                aria-label="Monthly youth submissions bar chart"
                            >
                                {monthlySubmissions.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                    >
                                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                                            {item.count}
                                        </span>
                                        <div className="flex h-36 w-full items-end rounded-t-md bg-muted/60">
                                            <div
                                                className="w-full rounded-t-md bg-[#294D9C] transition-[height] duration-700 ease-out"
                                                style={{
                                                    height: `${item.count === 0 ? 4 : (item.count / monthlyMax) * 100}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {item.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Middle Card (3 cols): Filled Pie Chart */}
            <Card
                className="dash-scale-in min-w-0 border-border/80 bg-card shadow-xs lg:col-span-3"
                style={{ animationDelay: '220ms' }}
            >
                <CardHeader className="pb-2">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#294D9C]/10 text-[#294D9C]">
                            <PieChartIcon className="size-4" />
                        </span>
                        <div>
                            <CardTitle className="text-base font-semibold">
                                Priority Tiers
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Vulnerability distribution
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-between gap-5 pt-2">
                    <div className="relative flex size-40 items-center justify-center">
                        <svg
                            viewBox="0 0 140 140"
                            className="size-full overflow-visible"
                            role="img"
                            aria-label="Priority tier pie chart"
                        >
                            {pieTotal === 0 ? (
                                <circle
                                    cx="70"
                                    cy="70"
                                    r="56"
                                    fill="#e2e8f0"
                                    stroke="#ffffff"
                                    strokeWidth="2.5"
                                />
                            ) : (
                                pieSlices.map((slice) => {
                                    if (slice.count === 0) {
                                        return null;
                                    }
                                    const isHovered = hoveredPie?.label === slice.label;
                                    return (
                                        <path
                                            key={slice.label}
                                            d={buildPieSlicePath(
                                                70,
                                                70,
                                                isHovered ? 60 : 56,
                                                slice.startAngle,
                                                slice.endAngle,
                                            )}
                                            fill={slice.color}
                                            stroke="#ffffff"
                                            strokeWidth="2.5"
                                            className="cursor-pointer transition-all duration-300"
                                            style={{
                                                opacity:
                                                    hoveredPie && !isHovered ? 0.55 : 1,
                                            }}
                                            onMouseEnter={() => setHoveredPie(slice)}
                                            onMouseLeave={() => setHoveredPie(null)}
                                        />
                                    );
                                })
                            )}
                        </svg>
                        {hoveredPie && (
                            <div className="pointer-events-none absolute -bottom-1 rounded-md bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-sm">
                                {hoveredPie.label}: {hoveredPie.count}
                            </div>
                        )}
                    </div>

                    <div className="flex w-full flex-col gap-2.5">
                        {pieSlices.map((slice) => (
                            <div
                                key={slice.label}
                                onMouseEnter={() => setHoveredPie(slice)}
                                onMouseLeave={() => setHoveredPie(null)}
                                className="flex cursor-pointer items-center justify-between text-xs"
                            >
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span
                                        className="size-2.5 shrink-0 rounded-full"
                                        style={{ backgroundColor: slice.color }}
                                    />
                                    <span className="truncate">{slice.label}</span>
                                </span>
                                <span className="font-semibold text-foreground tabular-nums">
                                    {slice.percentage}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Right Card (3 cols): Donut Ring Chart */}
            <Card
                className="dash-slide-right min-w-0 border-border/80 bg-card shadow-xs lg:col-span-3"
                style={{ animationDelay: '340ms' }}
            >
                <CardHeader className="pb-2">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#294D9C]/10 text-[#294D9C]">
                            <Activity className="size-4" />
                        </span>
                        <div>
                            <CardTitle className="text-base font-semibold">
                                {ageDistribution ? 'Age Brackets' : 'MPI Poverty Split'}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                {ageDistribution
                                    ? 'Youth age distribution'
                                    : 'Alkire–Foster classification'}
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-between gap-5 pt-2">
                    <div className="relative flex size-40 items-center justify-center">
                        <svg
                            viewBox="0 0 140 140"
                            className="size-full -rotate-90"
                            role="img"
                            aria-label="Breakdown donut chart"
                        >
                            <circle
                                cx="70"
                                cy="70"
                                r={donutRadius}
                                fill="none"
                                stroke="#e2e8f0"
                                strokeWidth="14"
                            />
                            {donutTotal > 0 &&
                                donutSlices.map((slice) => {
                                    const fraction = slice.count / donutTotal;
                                    const dash = Math.max(fraction * donutCirc - 2.5, 0);
                                    const offset = donutOffset;
                                    donutOffset += fraction * donutCirc;
                                    const isHovered = hoveredDonut?.label === slice.label;

                                    return (
                                        <circle
                                            key={slice.label}
                                            cx="70"
                                            cy="70"
                                            r={donutRadius}
                                            fill="none"
                                            stroke={slice.color}
                                            strokeWidth={isHovered ? 17 : 14}
                                            strokeDasharray={`${dash} ${donutCirc}`}
                                            strokeDashoffset={-offset}
                                            className="cursor-pointer transition-all duration-300"
                                            style={{
                                                opacity:
                                                    hoveredDonut && !isHovered ? 0.5 : 1,
                                            }}
                                            onMouseEnter={() => setHoveredDonut(slice)}
                                            onMouseLeave={() => setHoveredDonut(null)}
                                        />
                                    );
                                })}
                        </svg>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-xl font-bold text-foreground tabular-nums">
                                {hoveredDonut ? hoveredDonut.count : donutTotal}
                            </span>
                            <span className="max-w-16 text-[10px] leading-tight text-muted-foreground">
                                {hoveredDonut ? hoveredDonut.label : 'Total'}
                            </span>
                        </div>
                    </div>

                    <div className="flex w-full flex-col gap-2.5">
                        {donutSlices.map((slice) => (
                            <div
                                key={slice.label}
                                onMouseEnter={() => setHoveredDonut(slice)}
                                onMouseLeave={() => setHoveredDonut(null)}
                                className="flex cursor-pointer items-center justify-between text-xs"
                            >
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <span
                                        className="size-2.5 shrink-0 rounded-full"
                                        style={{ backgroundColor: slice.color }}
                                    />
                                    <span className="truncate">{slice.label}</span>
                                </span>
                                <span className="font-semibold text-foreground tabular-nums">
                                    {slice.percentage}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}
