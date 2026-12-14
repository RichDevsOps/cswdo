import { Head, Link, router } from '@inertiajs/react';
import { MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { index as youthIndex } from '@/actions/App/Http/Controllers/Barangay/YouthMonitoringController';
import { povertyIndicatorLabels } from '@/lib/poverty-indicators';

type Submission = {
    id: number;
    submitted_at: string;
    age_at_submission: number;
    age_bracket: string;
    vulnerability_tier: string;
    deprivation_flags: Record<string, boolean>;
    assistance_status: string;
    respondent: { name: string };
};

type Props = {
    submissions: {
        data: Submission[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    barangay: { id: number; name: string; code: string };
    filters: { vulnerability_tier: string; age_bracket: string };
};

export default function BarangayYouthIndex({
    submissions,
    barangay,
    filters,
}: Props) {
    const [tier, setTier] = useState(filters.vulnerability_tier);
    const [ageBracket, setAgeBracket] = useState(filters.age_bracket);

    function applyFilters(event: React.FormEvent) {
        event.preventDefault();
        router.get(
            youthIndex.url({
                query: {
                    vulnerability_tier: tier || undefined,
                    age_bracket: ageBracket || undefined,
                },
            }),
            {},
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title={`Youth Profiles — ${barangay.name}`} />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
                <header>
                    <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        <MapPin className="size-4" />
                        {barangay.name} · {barangay.code}
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                        Youth Profile Monitoring
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        View-only records for youth respondents in your
                        barangay. Profile entry and assessment are not
                        available to barangay accounts.
                    </p>
                </header>

                <Card>
                    <CardContent className="pt-6">
                        <form
                            onSubmit={applyFilters}
                            className="flex flex-col gap-3 sm:flex-row sm:items-end"
                        >
                            <label className="grid flex-1 gap-1 text-sm">
                                Vulnerability tier
                                <select
                                    value={tier}
                                    onChange={(event) =>
                                        setTier(event.target.value)
                                    }
                                    className="h-10 rounded-md border border-input bg-background px-3"
                                >
                                    <option value="">All tiers</option>
                                    <option>High Priority</option>
                                    <option>Moderate Priority</option>
                                    <option>Low Priority</option>
                                </select>
                            </label>
                            <label className="grid flex-1 gap-1 text-sm">
                                Age bracket
                                <select
                                    value={ageBracket}
                                    onChange={(event) =>
                                        setAgeBracket(event.target.value)
                                    }
                                    className="h-10 rounded-md border border-input bg-background px-3"
                                >
                                    <option value="">All youth</option>
                                    <option value="15-17">15–17</option>
                                    <option value="18-30">18–30</option>
                                </select>
                            </label>
                            <Button type="submit">
                                <Search className="size-4" />
                                Apply filters
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Submitted youth profiles</CardTitle>
                        <CardDescription>
                            {submissions.total} respondent submissions in{' '}
                            {barangay.name}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {submissions.data.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                                No records match these filters.
                            </p>
                        ) : (
                            submissions.data.map((submission) => (
                                <article
                                    key={submission.id}
                                    className="rounded-lg border p-4"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div>
                                            <h2 className="font-semibold">
                                                {submission.respondent.name}
                                            </h2>
                                            <p className="text-sm text-muted-foreground">
                                                Age {submission.age_at_submission}{' '}
                                                · {submission.age_bracket} ·{' '}
                                                {new Date(
                                                    submission.submitted_at,
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <Badge variant="outline">
                                                {submission.vulnerability_tier}
                                            </Badge>
                                            <Badge variant="secondary">
                                                {submission.assistance_status}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {Object.entries(
                                            submission.deprivation_flags,
                                        )
                                            .filter(([, active]) => active)
                                            .map(([indicator]) => (
                                                <Badge
                                                    key={indicator}
                                                    variant="outline"
                                                >
                                                    {povertyIndicatorLabels[indicator] ??
                                                        indicator}
                                                </Badge>
                                            ))}
                                        {Object.values(
                                            submission.deprivation_flags,
                                        ).every((active) => !active) && (
                                            <p className="text-sm text-muted-foreground">
                                                No triggered deprivations.
                                            </p>
                                        )}
                                    </div>
                                </article>
                            ))
                        )}
                        {submissions.links.length > 3 && (
                            <nav
                                className="flex flex-wrap gap-2 pt-2"
                                aria-label="Pagination"
                            >
                                {submissions.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            className={`rounded border px-3 py-1 text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ) : null,
                                )}
                            </nav>
                        )}
                    </CardContent>
                </Card>
            </main>
        </>
    );
}
