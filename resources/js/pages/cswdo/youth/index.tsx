import { Form, Head, Link, router } from '@inertiajs/react';
import { FileText, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import InputError from '@/components/input-error';
import YouthProfileController from '@/actions/App/Http/Controllers/Cswdo/YouthProfileController';
import { povertyIndicatorLabels } from '@/lib/poverty-indicators';

type Program = { id: number; name: string; code: string };
type Recommendation = {
    indicator: string;
    primary: Program | null;
    alternates: Program[];
};
type Submission = {
    id: number;
    submitted_at: string;
    age_at_submission: number;
    age_bracket: string;
    answers: Record<string, string>;
    deprivation_flags: Record<string, boolean>;
    indicator_weights: Record<string, number>;
    indicator_cutoffs: Record<string, number> | null;
    weighted_contributions: Record<string, number> | null;
    censored_deprivation_flags: Record<string, boolean> | null;
    weighted_score: number;
    censored_score: number | null;
    is_mpi_poor: boolean;
    vulnerability_tier: string;
    recommended_interventions: Recommendation[];
    assistance_status: string;
    assigned_program_id: number | null;
    assigned_program?: Program | null;
    respondent: {
        id: number;
        name: string;
        barangay: { id: number; name: string } | null;
    };
};

type Props = {
    submissions: {
        data: Submission[];
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    barangays: Array<{ id: number; name: string }>;
    programs: Program[];
    filters: {
        vulnerability_tier: string;
        age_bracket: string;
        barangay_id: string | number;
        sort: string;
    };
};

function ReviewForm({
    submission,
    programs,
}: {
    submission: Submission;
    programs: Program[];
}) {
    const recommendedIds = new Set(
        submission.recommended_interventions.flatMap((recommendation) => [
            ...(recommendation.primary ? [recommendation.primary.id] : []),
            ...recommendation.alternates.map((program) => program.id),
        ]),
    );

    return (
        <Form
            action={YouthProfileController.update.url(submission.id)}
            method="patch"
            className="grid gap-3 rounded-lg bg-muted/40 p-3 sm:grid-cols-3"
        >
            {({ errors, processing }) => (
                <>
                    <label className="grid gap-1 text-xs font-medium">
                        Assistance status
                        <select
                            name="assistance_status"
                            defaultValue={submission.assistance_status}
                            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                        >
                            {[
                                'Pending CSWDO Review',
                                'Approved',
                                'In Progress',
                                'Completed',
                                'Not Eligible',
                            ].map((status) => (
                                <option key={status}>{status}</option>
                            ))}
                        </select>
                        <InputError message={errors.assistance_status} />
                    </label>
                    <label className="grid gap-1 text-xs font-medium">
                        Recommended intervention
                        <select
                            name="assigned_program_id"
                            defaultValue={
                                submission.assigned_program_id?.toString() ?? ''
                            }
                            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                        >
                            <option value="">No assignment</option>
                            {programs
                                .filter((program) =>
                                    recommendedIds.has(program.id),
                                )
                                .map((program) => (
                                    <option
                                        key={program.id}
                                        value={program.id}
                                    >
                                        {program.name}
                                    </option>
                                ))}
                        </select>
                        <InputError message={errors.assigned_program_id} />
                    </label>
                    <div className="flex items-end">
                        <Button type="submit" size="sm" disabled={processing}>
                            {processing ? 'Saving…' : 'Save review'}
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}

export default function CswdoYouthIndex({
    submissions,
    barangays,
    programs,
    filters,
}: Props) {
    const [tier, setTier] = useState(filters.vulnerability_tier);
    const [ageBracket, setAgeBracket] = useState(filters.age_bracket);
    const [barangayId, setBarangayId] = useState(
        String(filters.barangay_id || ''),
    );
    const [sort, setSort] = useState(filters.sort);

    function applyFilters(event: React.FormEvent) {
        event.preventDefault();
        router.get(
            YouthProfileController.index.url({
                query: {
                    vulnerability_tier: tier || undefined,
                    age_bracket: ageBracket || undefined,
                    barangay_id: barangayId || undefined,
                    sort: sort || undefined,
                },
            }),
            {},
            { preserveState: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Youth Profile Review Queue" />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
                <header>
                    <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="size-4" />
                        CSWDO staff workspace
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                        Youth Profile Review Queue
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Review deterministic classifications and triggered
                        indicators. Suggested interventions are advisory;
                        official enrollment requires staff review.
                    </p>
                </header>

                <Card>
                    <CardContent className="pt-6">
                        <form
                            onSubmit={applyFilters}
                            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
                        >
                            <label className="grid gap-1 text-sm">
                                Priority tier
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
                            <label className="grid gap-1 text-sm">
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
                            <label className="grid gap-1 text-sm">
                                Barangay
                                <select
                                    value={barangayId}
                                    onChange={(event) =>
                                        setBarangayId(event.target.value)
                                    }
                                    className="h-10 rounded-md border border-input bg-background px-3"
                                >
                                    <option value="">All barangays</option>
                                    {barangays.map((barangay) => (
                                        <option
                                            key={barangay.id}
                                            value={barangay.id}
                                        >
                                            {barangay.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm">
                                Sort
                                <select
                                    value={sort}
                                    onChange={(event) =>
                                        setSort(event.target.value)
                                    }
                                    className="h-10 rounded-md border border-input bg-background px-3"
                                >
                                    <option value="priority">
                                        Highest priority
                                    </option>
                                    <option value="newest">Newest first</option>
                                    <option value="oldest">Oldest first</option>
                                </select>
                            </label>
                            <Button type="submit" className="self-end">
                                <Search className="size-4" />
                                Apply
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <section className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                        {submissions.total} youth profiles
                    </p>
                    {submissions.data.length === 0 && (
                        <Card>
                            <CardContent className="p-8 text-center text-sm text-muted-foreground">
                                No submissions match the selected filters.
                            </CardContent>
                        </Card>
                    )}
                    {submissions.data.map((submission) => (
                        <Card key={submission.id}>
                            <CardHeader>
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                    <div>
                                        <CardTitle className="text-lg">
                                            {submission.respondent.name}
                                        </CardTitle>
                                        <CardDescription>
                                            {submission.respondent.barangay
                                                ?.name ?? 'Barangay not set'}
                                            {' · '}Age{' '}
                                            {submission.age_at_submission}
                                            {' · '}{submission.age_bracket}
                                            {' · '}Submitted{' '}
                                            {new Date(
                                                submission.submitted_at,
                                            ).toLocaleDateString()}
                                        </CardDescription>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline">
                                            {submission.vulnerability_tier}
                                        </Badge>
                                        <Badge variant="secondary">
                                            Score{' '}
                                            {submission.weighted_score.toFixed(
                                                4,
                                            )}
                                        </Badge>
                                        <Link
                                            href={YouthProfileController.referral.url(
                                                submission.id,
                                            )}
                                            className="inline-flex h-8 items-center gap-2 rounded-md border px-3 text-xs hover:bg-muted"
                                        >
                                            <FileText className="size-3.5" />
                                            Print referral
                                        </Link>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4">
                                <div>
                                    <h2 className="text-sm font-semibold">
                                        Triggered deprivation indicators
                                    </h2>
                                    <div className="mt-2 flex flex-wrap gap-2">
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
                                            <span className="text-sm text-muted-foreground">
                                                No triggered indicators.
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <h2 className="mb-2 text-sm font-semibold">
                                        Alkire–Foster scoring breakdown
                                    </h2>
                                    <table className="w-full min-w-[640px] text-left text-xs">
                                        <thead className="border-b text-muted-foreground">
                                            <tr>
                                                <th className="py-2 pr-3">Indicator</th>
                                                <th className="px-3 py-2">Deprived</th>
                                                <th className="px-3 py-2">Weight</th>
                                                <th className="px-3 py-2">Contribution</th>
                                                <th className="px-3 py-2">Cutoff</th>
                                                <th className="px-3 py-2">Censored</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Object.entries(submission.deprivation_flags).map(
                                                ([indicator, deprived]) => (
                                                    <tr
                                                        key={indicator}
                                                        className="border-b last:border-0"
                                                    >
                                                        <td className="py-2 pr-3 font-medium">
                                                            {povertyIndicatorLabels[indicator] ?? indicator}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            {deprived ? 'Yes' : 'No'}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            {submission.indicator_weights[indicator]?.toFixed(6) ?? '—'}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            {submission.weighted_contributions?.[indicator]?.toFixed(6) ?? '—'}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            {submission.indicator_cutoffs?.[indicator]?.toFixed(4) ?? '—'}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            {submission.censored_deprivation_flags?.[indicator] ? 'Yes' : 'No'}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Censored score: {submission.censored_score?.toFixed(6) ?? 'Not recorded'}
                                    </p>
                                </div>

                                {submission.recommended_interventions.length >
                                    0 && (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {submission.recommended_interventions.map(
                                            (recommendation) => (
                                                <div
                                                    key={recommendation.indicator}
                                                    className="rounded-md border p-3 text-sm"
                                                >
                                                    <p className="font-medium">
                                                        {povertyIndicatorLabels[
                                                            recommendation.indicator
                                                        ] ??
                                                            recommendation.indicator}
                                                    </p>
                                                    <p className="mt-1 text-muted-foreground">
                                                        Primary:{' '}
                                                        {recommendation.primary
                                                            ?.name ??
                                                            'CSWDO assessment required'}
                                                    </p>
                                                    {recommendation.alternates.map(
                                                        (program) => (
                                                            <p
                                                                key={program.id}
                                                                className="mt-1 text-muted-foreground"
                                                            >
                                                                Alternative:{' '}
                                                                {program.name}
                                                            </p>
                                                        ),
                                                    )}
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}

                                <ReviewForm
                                    key={`${submission.id}-${submission.assistance_status}`}
                                    submission={submission}
                                    programs={programs}
                                />
                            </CardContent>
                        </Card>
                    ))}

                    {submissions.links.length > 3 && (
                        <nav
                            className="flex flex-wrap gap-2"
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
                </section>
            </main>
        </>
    );
}
