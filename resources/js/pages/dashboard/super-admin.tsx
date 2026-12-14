import { Head, Link } from '@inertiajs/react';
import {
    ClipboardList,
    Database,
    FolderKanban,
    MapPinned,
    Settings2,
    ShieldCheck,
    Users,
    UserX,
} from 'lucide-react';
import {
    AnalyticsGraphs,
    type DistributionItem,
    type MpiSummary,
} from '@/components/dashboard/analytics-graphs';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

type Props = {
    systemSummary: {
        total_users: number;
        active_users: number;
        deactivated_users: number;
        total_barangays: number;
        active_barangays: number;
        total_submissions: number;
        mpi_assessed_submissions: number;
        active_programs: number;
    };
    priorityDistribution: DistributionItem[];
    accountRoleDistribution: DistributionItem[];
    monthlySubmissions: DistributionItem[];
    mpiSummary: MpiSummary;
};

export default function SuperAdminDashboard({
    systemSummary,
    priorityDistribution,
    accountRoleDistribution,
    monthlySubmissions,
    mpiSummary,
}: Props) {
    const cards = [
        {
            label: 'Accounts',
            value: systemSummary.total_users,
            icon: Users,
            tone: 'bg-[#294D9C]/10 text-[#294D9C]',
        },
        {
            label: 'Active programs',
            value: systemSummary.active_programs,
            icon: FolderKanban,
            tone: 'bg-sky-500/10 text-sky-600',
        },
        {
            label: 'Deactivated accounts',
            value: systemSummary.deactivated_users,
            icon: UserX,
            tone: 'bg-amber-500/10 text-amber-600',
        },
        {
            label: 'Youth profiles',
            value: systemSummary.total_submissions,
            icon: ClipboardList,
            tone: 'bg-[#294D9C]/10 text-[#294D9C]',
        },
        {
            label: 'Active barangays',
            value: systemSummary.active_barangays,
            icon: MapPinned,
            tone: 'bg-sky-500/10 text-sky-600',
        },
    ];
    const roleMaximum = Math.max(
        ...accountRoleDistribution.map((item) => item.count),
        1,
    );
    const destinations = [
        {
            href: '/admin/users',
            title: 'User accounts & access',
            description: 'Manage roles, account activation, and staff access.',
            icon: Users,
        },
        {
            href: '/admin/barangays',
            title: 'Barangay master list',
            description: 'Maintain active Digos City barangay references.',
            icon: MapPinned,
        },
        {
            href: '/admin/programs',
            title: 'Intervention catalog',
            description: 'Maintain programs and eligible age brackets.',
            icon: Database,
        },
        {
            href: '/admin/thresholds',
            title: 'Decision-support parameters',
            description: 'Configure indicator weights and priority cutoffs.',
            icon: Settings2,
        },
    ];

    return (
        <>
            <Head title="Super Admin Control Panel" />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                <header>
                    <p className="text-sm font-medium text-violet-700 dark:text-violet-400">
                        System administration
                    </p>
                    <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                        Super Admin Control Panel
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage accounts, permissions, barangay references,
                        intervention catalogs, and decision-support settings.
                    </p>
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
                />

                <section className="grid gap-6 lg:grid-cols-2">
                    <Card
                        className="dash-slide-left shadow-xs"
                        style={{ animationDelay: '420ms' }}
                    >
                        <CardHeader>
                            <CardTitle>Accounts by role</CardTitle>
                            <CardDescription>
                                Registered accounts grouped by their assigned system role.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            {accountRoleDistribution.map((item) => (
                                <div key={item.label}>
                                    <div className="mb-1 flex justify-between text-sm">
                                        <span>{item.label}</span>
                                        <span className="font-medium">
                                            {item.count}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-sky-600"
                                            style={{
                                                width: `${(item.count / roleMaximum) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card
                        className="dash-slide-right shadow-xs"
                        style={{ animationDelay: '520ms' }}
                    >
                        <CardHeader>
                            <CardTitle>Multidimensional poverty snapshot</CardTitle>
                            <CardDescription>
                                Alkire–Foster measures use submissions with saved scoring and cutoff snapshots.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {[
                                    ['H · Headcount', mpiSummary.headcount_ratio],
                                    ['A · Intensity', mpiSummary.intensity],
                                    ['M0 · MPI', mpiSummary.mpi],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="rounded-lg border p-3"
                                    >
                                        <p className="text-xs text-muted-foreground">
                                            {label}
                                        </p>
                                        <p className="mt-1 text-lg font-semibold">
                                            {(Number(value) * 100).toFixed(1)}%
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {mpiSummary.poor_submissions} multidimensionally poor of{' '}
                                {mpiSummary.assessed_submissions} assessed submissions.
                            </p>
                            <div className="grid gap-2 sm:grid-cols-2">
                                {mpiSummary.indicators.map((indicator) => (
                                    <div
                                        key={indicator.key}
                                        className="flex items-center justify-between gap-3 rounded-md bg-muted/50 px-3 py-2 text-sm"
                                    >
                                        <span>{indicator.label}</span>
                                        <span className="shrink-0 font-medium">
                                            {indicator.censored_count} censored
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                MPI coverage: {systemSummary.mpi_assessed_submissions} assessed /
                                {` ${systemSummary.total_submissions}`} total submissions.
                            </p>
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-4 sm:grid-cols-2">
                    {destinations.map(({ href, title, description, icon: Icon }) => (
                        <Link key={href} href={href} className="group">
                            <Card className="h-full transition-colors group-hover:border-primary/50">
                                <CardHeader>
                                    <div className="flex items-center gap-3">
                                        <span className="rounded-lg bg-primary/10 p-2 text-primary">
                                            <Icon className="size-5" />
                                        </span>
                                        <div>
                                            <CardTitle className="text-base">
                                                {title}
                                            </CardTitle>
                                            <CardDescription className="mt-1">
                                                {description}
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        </Link>
                    ))}
                </section>

                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="size-4" />
                    Privileged accounts are assigned and verified by authorized
                    administrators. Youth registration cannot assign staff roles.
                </p>
            </main>
        </>
    );
}
