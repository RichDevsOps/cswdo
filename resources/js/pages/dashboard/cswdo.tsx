import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    BarChart3,
    ClipboardList,
    Clock,
    FolderKanban,
    MapPin,
    ShieldAlert,
    Users,
} from 'lucide-react';
import {
    AnalyticsGraphs,
    type BarangayBreakdownItem,
    type DistributionItem,
    type MpiSummary,
} from '@/components/dashboard/analytics-graphs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import YouthProfileController from '@/actions/App/Http/Controllers/Cswdo/YouthProfileController';

type Props = {
    roleType: string;
    summary: {
        total_profiles: number;
        high_priority: number;
        moderate_priority: number;
        low_priority: number;
        active_programs: number;
        pending_review: number;
        age_15_17: number;
        age_18_30: number;
    };
    priorityDistribution: DistributionItem[];
    monthlySubmissions: DistributionItem[];
    mpiSummary: MpiSummary;
    topBarangays: BarangayBreakdownItem[];
};

export default function CswdoDashboard({
    roleType,
    summary,
    priorityDistribution,
    monthlySubmissions,
    mpiSummary,
    topBarangays,
}: Props) {
    const cards = [
        {
            label: 'Submitted youth profiles',
            value: summary.total_profiles,
            icon: ClipboardList,
            tone: 'bg-[#294D9C]/10 text-[#294D9C]',
        },
        {
            label: 'High Priority',
            value: summary.high_priority,
            icon: ShieldAlert,
            tone: 'bg-rose-500/10 text-rose-600',
        },
        {
            label: 'Pending CSWDO review',
            value: summary.pending_review,
            icon: Clock,
            tone: 'bg-amber-500/10 text-amber-600',
        },
        {
            label: 'Moderate Priority',
            value: summary.moderate_priority,
            icon: AlertTriangle,
            tone: 'bg-sky-500/10 text-sky-600',
        },
        {
            label: 'Active programs',
            value: summary.active_programs,
            icon: FolderKanban,
            tone: 'bg-[#294D9C]/10 text-[#294D9C]',
        },
    ];

    return (
        <>
            <Head title="CSWDO Operations Dashboard" />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                <header className="dash-float-up flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                            City-wide · Digos City CSWDO
                        </p>
                        <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                            Welfare Officer Workspace
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Review youth-submitted profiles, inspect
                            deprivation indicators, and finalize referrals.
                        </p>
                    </div>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={YouthProfileController.index.url()}>
                            <ClipboardList className="size-4" />
                            Review youth profiles
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </header>

                <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
                    {cards.map(({ label, value, icon: Icon, tone }, index) => (
                        <Card
                            key={label}
                            className="dash-float-up flex h-full flex-col justify-between shadow-xs"
                            style={{ animationDelay: `${index * 70}ms` }}
                        >
                            <CardHeader className="flex flex-1 flex-row items-start justify-between gap-3 pb-2">
                                <CardDescription>{label}</CardDescription>
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone}`}
                                >
                                    <Icon className="size-4.5" />
                                </span>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <CardTitle className="text-2xl tabular-nums">
                                    {value}
                                </CardTitle>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <AnalyticsGraphs
                    priorityDistribution={priorityDistribution}
                    monthlySubmissions={monthlySubmissions}
                    mpiSummary={mpiSummary}
                    ageDistribution={{
                        age_15_17: summary.age_15_17,
                        age_18_30: summary.age_18_30,
                    }}
                    topBarangays={topBarangays}
                />

                <section className="grid gap-4 md:grid-cols-2">
                    <Card
                        className="dash-slide-left"
                        style={{ animationDelay: '540ms' }}
                    >
                        <CardHeader>
                            <Users className="size-5 text-emerald-600" />
                            <CardTitle>Profile review</CardTitle>
                            <CardDescription>
                                Filter and rank youth submissions across all
                                barangays by tier and age bracket.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Link
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                                href={YouthProfileController.index.url()}
                            >
                                Open review queue
                            </Link>
                        </CardContent>
                    </Card>
                    <Card
                        className="dash-slide-right"
                        style={{ animationDelay: '600ms' }}
                    >
                        <CardHeader>
                            <BarChart3 className="size-5 text-emerald-600" />
                            <CardTitle>Reports</CardTitle>
                            <CardDescription>
                                Monitor program activity and vulnerability
                                distribution city-wide.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Link
                                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                                href="/cswdo/reports"
                            >
                                Open full analytics report
                            </Link>
                        </CardContent>
                    </Card>
                </section>

                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" />
                    Signed in as {roleType.replaceAll('_', ' ')}. Suggested
                    interventions are advisory; welfare officers make the
                    official determination.
                </p>
            </main>
        </>
    );
}
