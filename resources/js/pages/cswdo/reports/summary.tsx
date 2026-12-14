import { Head } from '@inertiajs/react';
import { BarChart3, MapPin, Printer, TriangleAlert, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type Metrics = {
    total_submissions: number;
    high_priority: number;
    moderate_priority: number;
    low_priority: number;
    pending_review: number;
    age_15_17: number;
    age_18_30: number;
    mpi_assessed_submissions: number;
    mpi_poor_submissions: number;
    mpi_headcount_ratio: number;
    mpi_intensity: number;
    mpi_m0: number;
};

type IndicatorMetric = {
    key: string;
    label: string;
    triggered_count: number;
    censored_count: number;
    censored_contribution: number;
};

type BarangaySummary = {
    id: number;
    name: string;
    code: string;
    total_youth: number;
    high_priority: number;
    moderate_priority: number;
    low_priority: number;
};

export default function YouthAnalyticsSummary({
    metrics,
    indicatorMetrics,
    barangayBreakdown,
}: {
    metrics: Metrics;
    indicatorMetrics: IndicatorMetric[];
    barangayBreakdown: BarangaySummary[];
}) {
    const total = Math.max(metrics.total_submissions, 1);
    const printReport = () => window.print();

    return (
        <>
            <Head title="Youth Vulnerability Analytics" />
            <main className="flex flex-col gap-6 p-6 print:p-0">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                            <BarChart3 className="size-4" />
                            City-wide CSWDO analytics
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">
                            Youth Profile Summary
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Deterministic survey submission counts and
                            deprivation indicators across Digos City.
                        </p>
                    </div>
                    <Button
                        onClick={printReport}
                        variant="outline"
                        className="print:hidden"
                    >
                        <Printer className="size-4" />
                        Print summary
                    </Button>
                </header>

                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        ['Total submissions', metrics.total_submissions],
                        ['High Priority', metrics.high_priority],
                        ['Pending CSWDO review', metrics.pending_review],
                        ['Ages 15–17', metrics.age_15_17],
                    ].map(([label, value]) => (
                        <Card key={label}>
                            <CardHeader className="pb-2">
                                <CardDescription>{label}</CardDescription>
                                <CardTitle className="text-2xl">
                                    {value}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    ))}
                </section>

                <section className="grid gap-4 sm:grid-cols-3">
                    {[
                        ['H · Headcount ratio', metrics.mpi_headcount_ratio],
                        ['A · Poverty intensity', metrics.mpi_intensity],
                        ['M0 · Adjusted headcount', metrics.mpi_m0],
                    ].map(([label, value]) => (
                        <Card key={label}>
                            <CardHeader className="pb-2">
                                <CardDescription>{label}</CardDescription>
                                <CardTitle className="text-2xl">
                                    {(Number(value) * 100).toFixed(1)}%
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    ))}
                    <p className="text-xs text-muted-foreground sm:col-span-3">
                        Alkire–Foster measures use {metrics.mpi_assessed_submissions} submissions
                        with stored scoring snapshots ({metrics.mpi_poor_submissions} classified
                        as multidimensionally poor). Older records without saved cutoffs are
                        excluded from these measures.
                    </p>
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Priority distribution</CardTitle>
                            <CardDescription>
                                Based on submitted decision-support records.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            {[
                                ['High Priority', metrics.high_priority, 'bg-rose-500'],
                                ['Moderate Priority', metrics.moderate_priority, 'bg-amber-500'],
                                ['Low Priority', metrics.low_priority, 'bg-emerald-500'],
                            ].map(([label, count, color]) => (
                                <div key={label}>
                                    <div className="mb-1 flex justify-between text-sm">
                                        <span>{label}</span>
                                        <span className="font-medium">
                                            {count}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className={`h-full ${color}`}
                                            style={{
                                                width: `${(Number(count) / total) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                            <p className="text-xs text-muted-foreground">
                                Ages 18–30: {metrics.age_18_30}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TriangleAlert className="size-4 text-amber-600" />
                                Triggered deprivation indicators
                            </CardTitle>
                            <CardDescription>
                                Triggered counts and censored contributions among scored records.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-3 sm:grid-cols-2">
                            {indicatorMetrics.map((indicator) => (
                                <div
                                    key={indicator.key}
                                    className="rounded-lg border p-4"
                                >
                                    <p className="text-sm text-muted-foreground">
                                        {indicator.label}
                                    </p>
                                    <p className="mt-1 text-2xl font-semibold">
                                        {indicator.triggered_count}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {indicator.censored_count} censored ·{' '}
                                        {(indicator.censored_contribution * 100).toFixed(2)}% of M0
                                    </p>
                                </div>
                            ))}
                            {indicatorMetrics.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    No audited MPI submissions are available yet.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="size-4" />
                            Barangay distribution
                        </CardTitle>
                        <CardDescription>
                            Respondent counts and priority tiers by barangay.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-3 py-2">Barangay</th>
                                    <th className="px-3 py-2">Respondents</th>
                                    <th className="px-3 py-2">High</th>
                                    <th className="px-3 py-2">Moderate</th>
                                    <th className="px-3 py-2">Low</th>
                                </tr>
                            </thead>
                            <tbody>
                                {barangayBreakdown.map((barangay) => (
                                    <tr
                                        key={barangay.id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="px-3 py-3 font-medium">
                                            {barangay.name}
                                        </td>
                                        <td className="px-3 py-3">
                                            {barangay.total_youth}
                                        </td>
                                        <td className="px-3 py-3">
                                            {barangay.high_priority}
                                        </td>
                                        <td className="px-3 py-3">
                                            {barangay.moderate_priority}
                                        </td>
                                        <td className="px-3 py-3">
                                            {barangay.low_priority}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {barangayBreakdown.length === 0 && (
                            <p className="p-6 text-center text-sm text-muted-foreground">
                                No active barangays are configured.
                            </p>
                        )}
                    </CardContent>
                </Card>

                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="size-3.5" />
                    Counts are for decision support only and do not determine
                    entitlement to an LGU program.
                </p>
            </main>
        </>
    );
}
