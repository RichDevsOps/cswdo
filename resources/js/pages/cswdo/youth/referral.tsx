import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { povertyIndicatorLabels } from '@/lib/poverty-indicators';

type Submission = {
    id: number;
    submitted_at: string;
    age_at_submission: number;
    age_bracket: string;
    deprivation_flags: Record<string, boolean>;
    indicator_weights: Record<string, number>;
    indicator_cutoffs: Record<string, number> | null;
    weighted_contributions: Record<string, number> | null;
    censored_deprivation_flags: Record<string, boolean> | null;
    weighted_score: number;
    censored_score: number | null;
    is_mpi_poor: boolean;
    vulnerability_tier: string;
    assistance_status: string;
    respondent: {
        name: string;
        barangay: { name: string } | null;
    };
    assigned_program: { name: string; code: string } | null;
    reviewer: { name: string } | null;
};

export default function YouthReferral({
    submission,
}: {
    submission: Submission;
}) {
    const triggered = Object.entries(submission.deprivation_flags)
        .filter(([, active]) => active)
        .map(([indicator]) => povertyIndicatorLabels[indicator] ?? indicator);

    return (
        <>
            <Head title="Youth Referral Summary" />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-8 print:max-w-none print:p-0">
                <div className="flex justify-end print:hidden">
                    <Button onClick={() => window.print()}>
                        Print referral summary
                    </Button>
                </div>
                <article className="flex flex-col gap-6 rounded-lg border p-8 print:rounded-none print:border-0">
                    <header className="border-b pb-4">
                        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                            City Government of Digos · CSWDO
                        </p>
                        <h1 className="mt-2 text-2xl font-bold">
                            Youth Referral Summary
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Decision-support summary — not an approval or
                            guarantee of assistance.
                        </p>
                    </header>

                    <section className="grid gap-4 sm:grid-cols-2">
                        <p>
                            <span className="block text-xs text-muted-foreground">
                                Respondent
                            </span>
                            <strong>{submission.respondent.name}</strong>
                        </p>
                        <p>
                            <span className="block text-xs text-muted-foreground">
                                Barangay
                            </span>
                            <strong>
                                {submission.respondent.barangay?.name ??
                                    'Not recorded'}
                            </strong>
                        </p>
                        <p>
                            <span className="block text-xs text-muted-foreground">
                                Age bracket
                            </span>
                            <strong>
                                {submission.age_at_submission} years ·{' '}
                                {submission.age_bracket}
                            </strong>
                        </p>
                        <p>
                            <span className="block text-xs text-muted-foreground">
                                Submission date
                            </span>
                            <strong>
                                {new Date(
                                    submission.submitted_at,
                                ).toLocaleDateString()}
                            </strong>
                        </p>
                        <p>
                            <span className="block text-xs text-muted-foreground">
                                Vulnerability tier / weighted score
                            </span>
                            <strong>
                                {submission.vulnerability_tier} ·{' '}
                                {submission.weighted_score.toFixed(4)}
                            </strong>
                        </p>
                        <p>
                            <span className="block text-xs text-muted-foreground">
                                Assistance status
                            </span>
                            <strong>{submission.assistance_status}</strong>
                        </p>
                    </section>

                    <section>
                        <h2 className="font-semibold">
                            Triggered deprivation indicators
                        </h2>
                        <p className="mt-2 text-sm">
                            {triggered.length > 0
                                ? triggered.join(', ')
                                : 'No indicators triggered.'}
                        </p>
                    </section>

                    <section className="overflow-x-auto">
                        <h2 className="font-semibold">
                            Alkire–Foster scoring breakdown
                        </h2>
                        <table className="mt-2 w-full min-w-[640px] text-left text-sm">
                            <thead className="border-b text-xs text-muted-foreground">
                                <tr>
                                    <th className="py-2 pr-3">Indicator</th>
                                    <th className="px-3 py-2">Deprived</th>
                                    <th className="px-3 py-2">Weight</th>
                                    <th className="px-3 py-2">Weighted contribution</th>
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
                            Censored score: {submission.censored_score?.toFixed(6) ?? 'Not recorded'} ·{' '}
                            {submission.is_mpi_poor
                                ? 'Multidimensionally poor'
                                : 'Below the multidimensional poverty cutoff'}
                        </p>
                    </section>

                    <section>
                        <h2 className="font-semibold">Assigned intervention</h2>
                        <p className="mt-2 text-sm">
                            {submission.assigned_program?.name ??
                                'No intervention assigned'}
                            {submission.assigned_program
                                ? ` (${submission.assigned_program.code})`
                                : ''}
                        </p>
                    </section>

                    <footer className="border-t pt-4 text-sm">
                        Reviewed by:{' '}
                        {submission.reviewer?.name ?? 'Pending CSWDO review'}
                        <p className="mt-3 text-xs text-muted-foreground">
                            Final eligibility and enrollment are determined
                            by the CSWDO welfare officer after verification.
                        </p>
                    </footer>
                </article>
            </main>
        </>
    );
}
