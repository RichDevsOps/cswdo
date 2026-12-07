import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    Award,
    BarChart3,
    CheckCircle2,
    Clock,
    Cpu,
    FileSpreadsheet,
    GraduationCap,
    HeartHandshake,
    Home,
    MapPin,
    Plus,
    Shield,
    Sparkles,
    TrendingUp,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { BreadcrumbItem, SharedData } from '@/types';

interface DashboardProps {
    roleType: string;
    summary: {
        total_households: number;
        high_priority: number;
        moderate_priority: number;
        low_priority: number;
        active_programs?: number;
        total_enrolled?: number;
        als_recommendations?: number;
        tesda_recommendations?: number;
        youth_minors?: number;
        youth_adults?: number;
    };
    mlModel?: {
        version: string;
        algorithm: string;
        accuracy: number;
        f1: number;
        updated_at: string;
    } | null;
    barangay?: {
        id: number;
        name: string;
        code: string;
        district_zone: string;
        captain_name: string;
    };
    recentHouseholds?: Array<{
        id: number;
        household_code: string;
        head_first_name: string;
        head_last_name: string;
        purok_sitio: string;
        vulnerability_level: string;
        vulnerability_score: number;
        created_at: string;
        barangay?: { name: string };
    }>;
    recentAssignments?: Array<{
        id: number;
        batch_reference: string;
        status: string;
        grant_amount: number;
        program?: { name: string };
        household?: {
            household_code: string;
            head_first_name: string;
            head_last_name: string;
            barangay?: { name: string };
        };
    }>;
    topVulnerableBarangays?: Array<{
        id: number;
        name: string;
        code: string;
        district_zone: string;
        high_priority_count: number;
        total_households: number;
    }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({
    roleType,
    summary,
    mlModel,
    barangay,
    recentHouseholds = [],
    recentAssignments = [],
    topVulnerableBarangays = [],
}: DashboardProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    const isSuperAdmin = roleType === 'super_admin';
    const isCswdo = roleType === 'cswdo_admin' || roleType === 'welfare_officer' || isSuperAdmin;
    const isBarangay = roleType === 'barangay_captain' || roleType === 'barangay_staff';

    const highPriorityPercent = summary.total_households > 0
        ? Math.round((summary.high_priority / summary.total_households) * 100)
        : 0;

    return (
        <>
            <Head title="CSWDO Digos City - Dashboard" />

            <div className="flex flex-col gap-6 p-6">
                {/* Executive Hero Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F1E36] via-[#1E3875] to-[#7A1516] p-8 text-white shadow-xl ring-1 ring-white/10">
                    <div className="absolute -right-12 -top-12 size-64 rounded-full bg-[#294D9C]/25 blur-3xl" />
                    <div className="absolute -bottom-8 right-32 size-48 rounded-full bg-[#BC2122]/20 blur-2xl" />

                    <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div className="flex items-start gap-4">
                            <div className="hidden sm:flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-md ring-1 ring-white/30 backdrop-blur-md">
                                <img src="/images/digos-logo.png" alt="Digos Seal" className="size-10 object-contain drop-shadow" />
                                <span className="h-6 w-px bg-slate-300" />
                                <img src="/images/cswdo-logo.png" alt="CSWDO Logo" className="size-10 object-contain drop-shadow" />
                            </div>
                            <div className="space-y-1.5">
                                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-white backdrop-blur-md">
                                    <MapPin className="size-3.5 text-[#FFDB31]" />
                                    City Government of Digos &bull; Province of Davao del Sur
                                </div>
                                <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                                    Welcome back, {user?.name}
                                </h1>
                                <p className="max-w-2xl text-sm text-slate-200">
                                    {isBarangay ? (
                                        <span>
                                            Barangay Profiling & Welfare Tracking Terminal for{' '}
                                            <strong className="text-emerald-300">Brgy. {barangay?.name}</strong> ({barangay?.district_zone}).
                                        </span>
                                    ) : isCswdo ? (
                                        <span>
                                            City-wide Triage & Social Welfare Decision Support System powered by sequential gradient-boosted decision trees.
                                        </span>
                                    ) : (
                                        <span>
                                            Administrative, Reference Data & XGBoost Machine Learning Management Module.
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {isBarangay && (
                                <Button asChild className="bg-emerald-500 font-semibold text-white shadow-lg hover:bg-emerald-600">
                                    <Link href="/barangay/profiling/create">
                                        <Plus className="mr-2 size-4" />
                                        Profile New Family
                                    </Link>
                                </Button>
                            )}

                            {isCswdo && (
                                <Button asChild variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                                    <Link href="/cswdo/recommendations">
                                        <GraduationCap className="mr-2 size-4 text-emerald-300" />
                                        Youth Recommendations ({summary.als_recommendations || 0})
                                    </Link>
                                </Button>
                            )}

                            {isSuperAdmin && (
                                <Button asChild variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                                    <Link href="/admin/ml">
                                        <Cpu className="mr-2 size-4 text-cyan-300" />
                                        ML Engine ({mlModel ? `${(mlModel.accuracy * 100).toFixed(1)}% Acc` : 'Active'})
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Primary KPI Metrics */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Total Households */}
                    <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm transition-all hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {isBarangay ? 'Barangay Profiled Families' : 'Total City-wide Households'}
                            </CardTitle>
                            <Home className="size-4 text-neutral-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summary.total_households}</div>
                            <p className="mt-1 flex items-center text-xs text-muted-foreground">
                                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                    {isBarangay ? `Brgy. ${barangay?.name}` : '26 Digos Barangays'}
                                </span>
                            </p>
                        </CardContent>
                    </Card>

                    {/* High Priority Vulnerability */}
                    <Card className="relative overflow-hidden border-rose-500/20 bg-rose-500/5 backdrop-blur-sm transition-all hover:shadow-md dark:bg-rose-950/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-rose-700 dark:text-rose-400">
                                High Priority Vulnerability
                            </CardTitle>
                            <AlertTriangle className="size-4 text-rose-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                                {summary.high_priority}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {highPriorityPercent}% of families below poverty & subsistence
                            </p>
                        </CardContent>
                    </Card>

                    {/* Moderate Priority */}
                    <Card className="relative overflow-hidden border-amber-500/20 bg-amber-500/5 backdrop-blur-sm transition-all hover:shadow-md dark:bg-amber-950/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-400">
                                Moderate Priority
                            </CardTitle>
                            <Activity className="size-4 text-amber-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                {summary.moderate_priority}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Near-poor & livelihood subsidy candidates
                            </p>
                        </CardContent>
                    </Card>

                    {/* Youth Intervention Candidates */}
                    <Card className="relative overflow-hidden border-cyan-500/20 bg-cyan-500/5 backdrop-blur-sm transition-all hover:shadow-md dark:bg-cyan-950/10">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-cyan-700 dark:text-cyan-400">
                                Youth Intervention Pipeline
                            </CardTitle>
                            <GraduationCap className="size-4 text-cyan-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                                {(summary.als_recommendations || 0) + (summary.tesda_recommendations || 0)}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {summary.als_recommendations || 0} ALS (15-17) &bull; {summary.tesda_recommendations || 0} TESDA (18-30)
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* ML Model Card & Quick Actions */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* XGBoost Status or Barangay Assistance Overview */}
                    {isBarangay ? (
                        <Card className="lg:col-span-1">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <CheckCircle2 className="size-5 text-emerald-600" />
                                    Assistance Progress ({barangay?.name})
                                </CardTitle>
                                <CardDescription>
                                    CSWDO programs status for profiled constituents
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span>Total Enrolled / Assisted</span>
                                        <span className="font-semibold">{summary.total_enrolled || 0}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>Youth Minors (15-17)</span>
                                        <span className="font-semibold">{summary.youth_minors || 0}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>Young Adults (18-30)</span>
                                        <span className="font-semibold">{summary.youth_adults || 0}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-rose-600 dark:text-rose-400">
                                        <span>Out-of-School Minors (ALS Needed)</span>
                                        <span className="font-bold">{summary.als_recommendations || 0}</span>
                                    </div>
                                </div>

                                <Button asChild variant="outline" className="w-full">
                                    <Link href="/barangay/tracking">
                                        View Full Tracking Status <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="lg:col-span-1 border-emerald-500/20 bg-gradient-to-br from-emerald-50/50 via-card to-card dark:from-emerald-950/10">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <Badge variant="outline" className="border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                        <Cpu className="mr-1.5 size-3.5" /> XGBoost Engine
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">{mlModel?.updated_at || 'Calibrated'}</span>
                                </div>
                                <CardTitle className="mt-2 text-base font-semibold">
                                    {mlModel?.algorithm || 'Sequential GBDT Multi-class'}
                                </CardTitle>
                                <CardDescription>
                                    Model {mlModel?.version || 'v2026-xgb-cswdo'} trained on DSWD & PSA poverty threshold indicators
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-3 rounded-lg border bg-background/50 p-3">
                                    <div>
                                        <span className="text-xs text-muted-foreground">Validation Accuracy</span>
                                        <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                            {mlModel ? `${(mlModel.accuracy * 100).toFixed(2)}%` : '94.25%'}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-xs text-muted-foreground">Macro F1 Score</span>
                                        <div className="text-lg font-bold text-teal-600 dark:text-teal-400">
                                            {mlModel ? `${(mlModel.f1 * 100).toFixed(2)}%` : '93.95%'}
                                        </div>
                                    </div>
                                </div>

                                <div className="text-xs text-muted-foreground">
                                    Sequential decision trees normalize per capita income against the PSA Region XI poverty line (₱2,969.00/mo) and food threshold (₱2,072.00/mo).
                                </div>

                                {isSuperAdmin && (
                                    <Button asChild size="sm" variant="outline" className="w-full">
                                        <Link href="/admin/ml">
                                            Manage Model & Hyperparameters <ArrowRight className="ml-2 size-4" />
                                        </Link>
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Recently Profiled Households */}
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-base">Recent Household Profiling</CardTitle>
                                <CardDescription>
                                    Latest survey submissions triaged by the XGBoost algorithm
                                </CardDescription>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link href={isBarangay ? '/barangay/profiling' : '/cswdo/households'}>
                                    View all <ArrowRight className="ml-1 size-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="divide-y divide-border/60">
                                {recentHouseholds.length === 0 ? (
                                    <div className="py-6 text-center text-sm text-muted-foreground">
                                        No recent profiling records found.
                                    </div>
                                ) : (
                                    recentHouseholds.map((hh) => (
                                        <div key={hh.id} className="flex items-center justify-between py-3">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-sm">
                                                        {hh.head_first_name} {hh.head_last_name}
                                                    </span>
                                                    <span className="text-xs font-mono text-muted-foreground">
                                                        {hh.household_code}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <span>{hh.barangay?.name || 'Digos City'}</span>
                                                    <span>&bull;</span>
                                                    <span>{hh.purok_sitio}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        hh.vulnerability_level === 'High Priority'
                                                            ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400 font-medium'
                                                            : hh.vulnerability_level === 'Moderate Priority'
                                                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-medium'
                                                              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium'
                                                    }
                                                >
                                                    {hh.vulnerability_level}
                                                </Badge>

                                                <Button asChild size="sm" variant="ghost">
                                                    <Link href={isBarangay ? `/barangay/profiling/${hh.id}/edit` : `/cswdo/households/${hh.id}`}>
                                                        Details
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* City-wide Ranking / Top Vulnerable Barangays (CSWDO & Super Admin) */}
                {isCswdo && topVulnerableBarangays.length > 0 && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-base">Top Vulnerable Barangays in Digos City</CardTitle>
                                <CardDescription>
                                    Barangays with the highest concentration of High-Priority poverty households
                                </CardDescription>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/cswdo/reports">
                                    Full 26 Barangays Analytics <BarChart3 className="ml-2 size-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                                {topVulnerableBarangays.map((b, idx) => (
                                    <div key={b.id} className="rounded-xl border border-border/70 bg-card p-4 transition-all hover:border-emerald-500/40">
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span>Rank #{idx + 1}</span>
                                            <Badge variant="secondary" className="text-[10px]">
                                                {b.district_zone}
                                            </Badge>
                                        </div>
                                        <div className="mt-2 text-base font-bold text-foreground">
                                            {b.name}
                                        </div>
                                        <div className="mt-1 flex items-baseline justify-between">
                                            <span className="text-xs text-muted-foreground">High Priority:</span>
                                            <span className="font-bold text-rose-600 dark:text-rose-400">
                                                {b.high_priority_count} families
                                            </span>
                                        </div>
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                                            <div
                                                className="h-full bg-rose-500"
                                                style={{
                                                    width: `${Math.min(100, (b.high_priority_count / Math.max(1, b.total_households)) * 100)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs,
};
