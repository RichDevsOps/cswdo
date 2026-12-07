import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    BarChart3,
    CheckCircle2,
    Download,
    FileSpreadsheet,
    GraduationCap,
    HeartHandshake,
    Home,
    MapPin,
    PieChart,
    Printer,
    ShieldAlert,
    TrendingUp,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { BreadcrumbItem } from '@/types';

interface BarangayStat {
    id: number;
    name: string;
    code: string;
    district_zone: string;
    total_households: number;
    high_priority: number;
    moderate_priority: number;
    low_priority: number;
    total_interventions: number;
    completed_interventions: number;
}

interface AnalyticsPageProps {
    metrics: {
        total_households: number;
        high_priority: number;
        moderate_priority: number;
        low_priority: number;
        total_members: number;
        total_dependents: number;
        total_4ps: number;
        total_pwd: number;
        total_seniors: number;
        total_oscy: number;
        total_grants_disbursed: number;
    };
    interventionsFunnel: {
        total: number;
        pending: number;
        approved: number;
        disbursed: number;
        completed: number;
    };
    youthBreakdown: {
        minors_15_17: number;
        young_adults_18_30: number;
        als_recommended: number;
        tesda_recommended: number;
    };
    deprivations: {
        housing_fragile: number;
        unsafe_water: number;
        unimproved_sanitation: number;
    };
    barangayBreakdown: BarangayStat[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'CSWDO Operations', href: '/cswdo/households' },
    { title: 'Summary Reports & Visual Analytics', href: '/cswdo/reports' },
];

export default function AnalyticsReportsIndex({
    metrics,
    interventionsFunnel,
    youthBreakdown,
    deprivations,
    barangayBreakdown,
}: AnalyticsPageProps) {
    const handlePrint = () => {
        window.print();
    };

    const highPercent = metrics.total_households > 0
        ? Math.round((metrics.high_priority / metrics.total_households) * 100)
        : 0;
    const modPercent = metrics.total_households > 0
        ? Math.round((metrics.moderate_priority / metrics.total_households) * 100)
        : 0;
    const lowPercent = metrics.total_households > 0
        ? Math.round((metrics.low_priority / metrics.total_households) * 100)
        : 0;

    return (
        <>
            <Head title="Summary Reports & Visual Analytics - CSWDO Digos City" />

            <div className="flex flex-col gap-6 p-6 print:p-0">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <BarChart3 className="size-3.5" /> City Social Welfare & Development Office
                        </div>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">
                            Digos City Social Welfare Summary Reports & Visual Analytics
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            CSWDO Objective 2.5: Consolidated vulnerability distribution and completed interventions across all 26 Digos City barangays.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 print:hidden">
                        <Button onClick={handlePrint} variant="outline" className="border-border">
                            <Printer className="mr-2 size-4" /> Print Official Report
                        </Button>
                    </div>
                </div>

                {/* Key Metrics Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Profiled Population</CardTitle>
                            <Users className="size-4 text-neutral-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-extrabold text-foreground">{metrics.total_members}</div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Across {metrics.total_households} families ({metrics.total_dependents} dependents)
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-rose-500 bg-rose-500/5">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-rose-700 dark:text-rose-400">
                                High Priority Poverty
                            </CardTitle>
                            <AlertTriangle className="size-4 text-rose-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                                {metrics.high_priority}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {highPercent}% of families below PSA poverty benchmark
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-emerald-600 bg-emerald-500/5">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                                Completed Interventions
                            </CardTitle>
                            <CheckCircle2 className="size-4 text-emerald-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                                {interventionsFunnel.completed}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {interventionsFunnel.disbursed} disbursed &bull; {interventionsFunnel.approved} approved
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60 border-l-4 border-l-teal-600 bg-teal-500/5">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-teal-700 dark:text-teal-400">
                                Grants & Subsidies Disbursed
                            </CardTitle>
                            <TrendingUp className="size-4 text-teal-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-extrabold text-teal-700 dark:text-teal-400">
                                ₱{Number(metrics.total_grants_disbursed).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">Direct welfare aid released</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Visual Analytics Sections */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Vulnerability Distribution Visual */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <PieChart className="size-4 text-emerald-600" />
                                Vulnerability Triage Distribution
                            </CardTitle>
                            <CardDescription>
                                XGBoost Tabular Classification breakdown across Digos City
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Distribution Bar */}
                            <div className="flex h-5 w-full overflow-hidden rounded-full border bg-muted">
                                <div style={{ width: `${highPercent}%` }} className="bg-rose-500" title={`High: ${highPercent}%`} />
                                <div style={{ width: `${modPercent}%` }} className="bg-amber-500" title={`Moderate: ${modPercent}%`} />
                                <div style={{ width: `${lowPercent}%` }} className="bg-emerald-500" title={`Low: ${lowPercent}%`} />
                            </div>

                            <div className="space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 font-medium text-rose-700 dark:text-rose-400">
                                        <span className="size-2.5 rounded-full bg-rose-500" /> High Priority (Urgent)
                                    </span>
                                    <span className="font-bold">{metrics.high_priority} ({highPercent}%)</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                                        <span className="size-2.5 rounded-full bg-amber-500" /> Moderate Priority
                                    </span>
                                    <span className="font-bold">{metrics.moderate_priority} ({modPercent}%)</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                                        <span className="size-2.5 rounded-full bg-emerald-500" /> Low Priority
                                    </span>
                                    <span className="font-bold">{metrics.low_priority} ({lowPercent}%)</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Program Intervention Funnel */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <HeartHandshake className="size-4 text-blue-600" />
                                Welfare Intervention Pipeline Funnel
                            </CardTitle>
                            <CardDescription>
                                Beneficiary progression from review to completion
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {[
                                { label: 'Assigned / Pending Review', count: interventionsFunnel.pending, color: 'bg-neutral-500' },
                                { label: 'CSWDO Approved', count: interventionsFunnel.approved, color: 'bg-blue-600' },
                                { label: 'Funds / Grants Disbursed', count: interventionsFunnel.disbursed, color: 'bg-teal-600' },
                                { label: 'Interventions Completed', count: interventionsFunnel.completed, color: 'bg-emerald-600' },
                            ].map((stage) => {
                                const percent = interventionsFunnel.total > 0
                                    ? Math.round((stage.count / interventionsFunnel.total) * 100)
                                    : 0;
                                return (
                                    <div key={stage.label} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-medium text-foreground">{stage.label}</span>
                                            <span className="font-bold font-mono">{stage.count} ({percent}%)</span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                            <div className={`h-full ${stage.color}`} style={{ width: `${percent}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Youth Demographics & Living Standards */}
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <GraduationCap className="size-4 text-cyan-600" />
                                Youth & Living Standards Deficits
                            </CardTitle>
                            <CardDescription>
                                Priority social vulnerability indicators
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground text-xs">Minors (15-17):</span>
                                <span className="font-semibold text-xs">{youthBreakdown.minors_15_17} ({youthBreakdown.als_recommended} ALS candidates)</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground text-xs">Young Adults (18-30):</span>
                                <span className="font-semibold text-xs">{youthBreakdown.young_adults_18_30} ({youthBreakdown.tesda_recommended} TESDA candidates)</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground text-xs">Light / Makeshift Dwellings:</span>
                                <span className="font-semibold text-xs text-rose-600">{deprivations.housing_fragile} households</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-muted-foreground text-xs">Unsafe Drinking Water Source:</span>
                                <span className="font-semibold text-xs text-amber-600">{deprivations.unsafe_water} households</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground text-xs">Open / Unsanitary Toilets:</span>
                                <span className="font-semibold text-xs text-amber-600">{deprivations.unimproved_sanitation} households</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Official 26 Barangays Master Analytics Table */}
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">Digos City 26 Barangays Consolidated Register</CardTitle>
                            <CardDescription>
                                Official vulnerability classification distribution and intervention completion rates
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3.5">Barangay Name</th>
                                        <th className="px-6 py-3.5">Code</th>
                                        <th className="px-6 py-3.5">District / Zone</th>
                                        <th className="px-6 py-3.5">Profiled Households</th>
                                        <th className="px-6 py-3.5">High Priority (Urgent)</th>
                                        <th className="px-6 py-3.5">Moderate</th>
                                        <th className="px-6 py-3.5">Low</th>
                                        <th className="px-6 py-3.5 text-right">Interventions Completed</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {barangayBreakdown.map((b) => (
                                        <tr key={b.id} className="transition-colors hover:bg-muted/20">
                                            <td className="px-6 py-4 font-semibold text-foreground">
                                                {b.name}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                                                {b.code}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="outline" className="text-xs">
                                                    {b.district_zone}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 font-bold">
                                                {b.total_households}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-rose-600 dark:text-rose-400">
                                                {b.high_priority}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-amber-600 dark:text-amber-400">
                                                {b.moderate_priority}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-emerald-600 dark:text-emerald-400">
                                                {b.low_priority}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                                    {b.completed_interventions}
                                                </span>
                                                <span className="text-xs text-muted-foreground"> / {b.total_interventions} total</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AnalyticsReportsIndex.layout = { breadcrumbs };
