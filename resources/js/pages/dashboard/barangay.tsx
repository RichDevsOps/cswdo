import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    ClipboardCheck,
    Eye,
    GraduationCap,
    MapPin,
    TrendingUp,
    UserCheck,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { index as youthIndex } from '@/actions/App/Http/Controllers/Barangay/YouthMonitoringController';

type Summary = {
    registered_youth: number;
    total: number;
    age_15_17: number;
    age_18_30: number;
};

type DistributionItem = {
    label: string;
    count: number;
};

type ResidentUser = {
    id: number;
    name: string;
    email: string;
    phone_number: string | null;
    age: number | null;
    age_bracket: string | null;
    is_active: boolean;
    has_submitted: boolean;
    assistance_status: string | null;
    registered_at: string | null;
};

type RecentSubmission = {
    id: number;
    name: string;
    age_bracket: string;
    assistance_status: string;
    submitted_at: string;
};

type Props = {
    barangay: { id: number; name: string; code: string };
    summary: Summary;
    monthlySubmissions: DistributionItem[];
    assistanceBreakdown: DistributionItem[];
    residentUsers: ResidentUser[];
    recentSubmissions: RecentSubmission[];
};

export default function BarangayDashboard({
    barangay,
    summary,
    monthlySubmissions,
    assistanceBreakdown,
    residentUsers,
    recentSubmissions,
}: Props) {
    const cards = [
        {
            label: 'Registered youth residents',
            value: summary.registered_youth,
            icon: Users,
            tone: 'bg-[#294D9C]/10 text-[#294D9C]',
        },
        {
            label: 'Surveyed youth',
            value: summary.total,
            icon: ClipboardCheck,
            tone: 'bg-sky-500/10 text-sky-600',
        },
        {
            label: 'Minors (Ages 15–17)',
            value: summary.age_15_17,
            icon: GraduationCap,
            tone: 'bg-amber-500/10 text-amber-600',
        },
        {
            label: 'Young Adults (Ages 18–30)',
            value: summary.age_18_30,
            icon: UserCheck,
            tone: 'bg-[#294D9C]/10 text-[#294D9C]',
        },
    ];

    const monthlyMax = Math.max(...monthlySubmissions.map((m) => m.count), 1);
    const totalAge = summary.age_15_17 + summary.age_18_30;
    const ageRadius = 48;
    const ageCirc = 2 * Math.PI * ageRadius;
    const minorsFraction = totalAge > 0 ? summary.age_15_17 / totalAge : 0;
    const adultsFraction = totalAge > 0 ? summary.age_18_30 / totalAge : 0;

    const assistanceTotal = Math.max(
        assistanceBreakdown.reduce((sum, item) => sum + item.count, 0),
        1,
    );

    return (
        <>
            <Head title={`Barangay Dashboard — ${barangay.name}`} />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                <header className="dash-float-up flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 text-sm font-medium text-[#294D9C]">
                            <MapPin className="size-4" />
                            {barangay.name} · {barangay.code}
                        </div>
                        <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                            Barangay Resident Overview
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Read-only resident participation and CSWDO referral status
                            summary for {barangay.name}.
                        </p>
                    </div>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={youthIndex()}>
                            <Eye className="size-4" />
                            View youth records
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </header>

                <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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

                <section className="grid gap-6 lg:grid-cols-12">
                    <Card
                        className="dash-slide-left min-w-0 shadow-xs lg:col-span-5"
                        style={{ animationDelay: '180ms' }}
                    >
                        <CardHeader className="pb-2">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#294D9C]/10 text-[#294D9C]">
                                    <TrendingUp className="size-4" />
                                </span>
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Monthly Resident Submissions
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Last 6 months in {barangay.name}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="flex h-44 items-end gap-3 pt-4"
                                role="img"
                                aria-label="Monthly resident submissions bar chart"
                            >
                                {monthlySubmissions.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                    >
                                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                                            {item.count}
                                        </span>
                                        <div className="flex h-32 w-full items-end rounded-t-md bg-muted/60">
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
                        </CardContent>
                    </Card>

                    <Card
                        className="dash-scale-in min-w-0 shadow-xs lg:col-span-3"
                        style={{ animationDelay: '280ms' }}
                    >
                        <CardHeader className="pb-2">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#294D9C]/10 text-[#294D9C]">
                                    <Activity className="size-4" />
                                </span>
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Resident Age Split
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        15–17 vs. 18–30 years
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4 pt-2">
                            <div className="relative flex size-36 items-center justify-center">
                                <svg
                                    viewBox="0 0 128 128"
                                    className="size-full -rotate-90"
                                    role="img"
                                    aria-label="Resident age bracket donut chart"
                                >
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r={ageRadius}
                                        fill="none"
                                        stroke="#e2e8f0"
                                        strokeWidth="13"
                                    />
                                    {totalAge > 0 && (
                                        <>
                                            <circle
                                                cx="64"
                                                cy="64"
                                                r={ageRadius}
                                                fill="none"
                                                stroke="#294D9C"
                                                strokeWidth="13"
                                                strokeDasharray={`${Math.max(minorsFraction * ageCirc - 2, 0)} ${ageCirc}`}
                                                strokeDashoffset={0}
                                            />
                                            <circle
                                                cx="64"
                                                cy="64"
                                                r={ageRadius}
                                                fill="none"
                                                stroke="#f59e0b"
                                                strokeWidth="13"
                                                strokeDasharray={`${Math.max(adultsFraction * ageCirc - 2, 0)} ${ageCirc}`}
                                                strokeDashoffset={-(minorsFraction * ageCirc)}
                                            />
                                        </>
                                    )}
                                </svg>
                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-xl font-bold tabular-nums">
                                        {totalAge}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                        Surveyed
                                    </span>
                                </div>
                            </div>
                            <div className="flex w-full flex-col gap-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <span className="size-2.5 rounded-full bg-[#294D9C]" />
                                        Ages 15–17
                                    </span>
                                    <span className="font-semibold tabular-nums">
                                        {summary.age_15_17}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <span className="size-2.5 rounded-full bg-amber-500" />
                                        Ages 18–30
                                    </span>
                                    <span className="font-semibold tabular-nums">
                                        {summary.age_18_30}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card
                        className="dash-slide-right min-w-0 shadow-xs lg:col-span-4"
                        style={{ animationDelay: '360ms' }}
                    >
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-semibold">
                                CSWDO Referral Status
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Assistance progress for {barangay.name} residents
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3.5 pt-2">
                            {assistanceBreakdown.map((item) => (
                                <div key={item.label} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">
                                            {item.label}
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            {item.count}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-[#294D9C] transition-all duration-700 ease-out"
                                            style={{
                                                width: `${(item.count / assistanceTotal) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <Card
                    className="dash-float-up shadow-xs"
                    style={{ animationDelay: '400ms' }}
                >
                    <CardHeader>
                        <CardTitle>Registered youth residents</CardTitle>
                        <CardDescription>
                            Youth resident accounts registered under{' '}
                            {barangay.name} ({residentUsers.length}).
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {residentUsers.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                No youth resident accounts are registered in{' '}
                                {barangay.name} yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[560px] text-left text-sm">
                                    <thead className="border-b text-xs uppercase text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2">Resident</th>
                                            <th className="px-3 py-2">Contact</th>
                                            <th className="px-3 py-2">Age / Bracket</th>
                                            <th className="px-3 py-2">Survey Status</th>
                                            <th className="px-3 py-2">Referral</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {residentUsers.map((resident) => (
                                            <tr
                                                key={resident.id}
                                                className="border-b last:border-0"
                                            >
                                                <td className="px-3 py-3 font-medium">
                                                    {resident.name}
                                                </td>
                                                <td className="px-3 py-3 text-xs text-muted-foreground">
                                                    <div>{resident.email}</div>
                                                    {resident.phone_number && (
                                                        <div>{resident.phone_number}</div>
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-xs">
                                                    {resident.age !== null
                                                        ? `${resident.age} yrs (${resident.age_bracket ?? '—'})`
                                                        : '—'}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Badge
                                                        variant={
                                                            resident.has_submitted
                                                                ? 'default'
                                                                : 'outline'
                                                        }
                                                    >
                                                        {resident.has_submitted
                                                            ? 'Surveyed'
                                                            : 'Not yet surveyed'}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Badge variant="secondary">
                                                        {resident.assistance_status ??
                                                            '—'}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card
                    className="dash-float-up shadow-xs"
                    style={{ animationDelay: '480ms' }}
                >
                    <CardHeader>
                        <CardTitle>Recent youth submissions</CardTitle>
                        <CardDescription>
                            Limited to {barangay.name} residents. Only CSWDO can
                            assess priority or update assistance status.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {recentSubmissions.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                No youth profiles have been submitted in this
                                barangay.
                            </p>
                        ) : (
                            recentSubmissions.map((submission) => (
                                <div
                                    key={submission.id}
                                    className="flex flex-col justify-between gap-2 rounded-lg border p-4 sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {submission.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Ages {submission.age_bracket} · Submitted{' '}
                                            {new Date(
                                                submission.submitted_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <Badge variant="secondary">
                                        {submission.assistance_status}
                                    </Badge>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </main>
        </>
    );
}
