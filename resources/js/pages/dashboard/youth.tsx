import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ClipboardCheck, ClipboardList, Clock3, UserCog } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { create as createSurvey } from '@/actions/App/Http/Controllers/Youth/SurveyController';
import { edit as editProfile } from '@/routes/profile';
import { povertyIndicatorLabels } from '@/lib/poverty-indicators';

type Program = {
    id: number;
    name: string;
    code: string;
    category: string;
};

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
    weighted_score: number;
    is_mpi_poor: boolean;
    vulnerability_tier: string;
    recommended_interventions: Recommendation[];
    assistance_status: string;
    assigned_program?: Program | null;
};

type Props = {
    submissions: Submission[];
    highPrioritySubmission: Submission | null;
    canSubmitSurvey: boolean;
};

function indicatorLabel(indicator: string): string {
    return povertyIndicatorLabels[indicator] ?? indicator;
}

export default function YouthDashboard({
    submissions,
    highPrioritySubmission,
    canSubmitSurvey,
}: Props) {
    const [showPriorityModal, setShowPriorityModal] = useState(
        highPrioritySubmission !== null,
    );
    const latestSubmission = submissions[0];

    return (
        <>
            <Head title="My Youth Dashboard" />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                            Digos City CSWDO
                        </p>
                        <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                            My Youth Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Complete your profile and follow the progress of
                            your submissions.
                        </p>
                    </div>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                        <Button asChild variant="outline" className="w-full sm:w-auto">
                            <Link href={editProfile()}>
                                <UserCog className="size-4" />
                                Edit my info
                            </Link>
                        </Button>
                        {canSubmitSurvey && (
                            <Button asChild className="w-full sm:w-auto">
                                <Link href={createSurvey()}>
                                    <ClipboardList className="size-4" />
                                    {latestSubmission
                                        ? 'Update my profile'
                                        : 'Start my profile'}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Survey submissions</CardDescription>
                            <CardTitle className="text-2xl">
                                {submissions.length}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Latest classification</CardDescription>
                            <CardTitle className="text-lg">
                                {latestSubmission?.vulnerability_tier ??
                                    'Not yet profiled'}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Assistance status</CardDescription>
                            <CardTitle className="text-lg">
                                {latestSubmission?.assistance_status ??
                                    'No submission'}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </section>

                <Card>
                    <CardHeader>
                        <CardTitle>Submission history</CardTitle>
                        <CardDescription>
                            Your vulnerability summary and CSWDO assistance
                            tracking status.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        {submissions.length === 0 ? (
                            <div className="rounded-lg border border-dashed p-8 text-center">
                                <ClipboardCheck className="mx-auto size-8 text-muted-foreground" />
                                <p className="mt-3 font-medium">
                                    No profile submitted yet
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Complete the survey to see your
                                    decision-support summary here.
                                </p>
                            </div>
                        ) : (
                            submissions.map((submission) => (
                                <article
                                    key={submission.id}
                                    className="rounded-lg border p-4"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="font-semibold">
                                                    {submission.vulnerability_tier}
                                                </h2>
                                                <Badge variant="outline">
                                                    Age {submission.age_at_submission}
                                                    {' · '}
                                                    {submission.age_bracket}
                                                </Badge>
                                            </div>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                Submitted{' '}
                                                {new Date(
                                                    submission.submitted_at,
                                                ).toLocaleDateString()}
                                                {' · '}Weighted score{' '}
                                                {submission.weighted_score.toFixed(
                                                    4,
                                                )}
                                            </p>
                                        </div>
                                        <Badge variant="secondary">
                                            <Clock3 className="mr-1 size-3" />
                                            {submission.assistance_status}
                                        </Badge>
                                    </div>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {Object.entries(
                                            submission.deprivation_flags,
                                        )
                                            .filter(([, value]) => value)
                                            .map(([indicator]) => (
                                                <Badge
                                                    key={indicator}
                                                    variant="outline"
                                                >
                                                    {indicatorLabel(indicator)}
                                                </Badge>
                                            ))}
                                        {Object.values(
                                            submission.deprivation_flags,
                                        ).every((value) => !value) && (
                                            <p className="text-sm text-muted-foreground">
                                                No deprivation indicators were
                                                triggered.
                                            </p>
                                        )}
                                    </div>
                                    {submission.assigned_program && (
                                        <p className="mt-3 text-sm">
                                            Assigned intervention:{' '}
                                            <span className="font-medium">
                                                {submission.assigned_program.name}
                                            </span>
                                        </p>
                                    )}
                                </article>
                            ))
                        )}
                    </CardContent>
                </Card>
            </main>

            <Dialog
                open={showPriorityModal}
                onOpenChange={setShowPriorityModal}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>High priority support options</DialogTitle>
                        <DialogDescription>
                            Your answers triggered a High Priority
                            decision-support classification. These are
                            suggested options based on your age and reported
                            needs, not an approval or guarantee of benefits.
                        </DialogDescription>
                    </DialogHeader>
                    {highPrioritySubmission && (
                        <div className="flex flex-col gap-4">
                            <p className="text-sm">
                                Age bracket:{' '}
                                <strong>{highPrioritySubmission.age_bracket}</strong>
                            </p>
                            {highPrioritySubmission.recommended_interventions
                                .length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    A CSWDO welfare officer will review your
                                    profile and confirm available support.
                                </p>
                            ) : (
                                highPrioritySubmission.recommended_interventions.map(
                                    (recommendation) => (
                                        <section
                                            key={recommendation.indicator}
                                            className="rounded-lg border p-4"
                                        >
                                            <h3 className="font-semibold">
                                                {indicatorLabel(
                                                    recommendation.indicator,
                                                )}
                                            </h3>
                                            {recommendation.primary && (
                                                <p className="mt-2 text-sm">
                                                    Suggested: {recommendation.primary.name}
                                                </p>
                                            )}
                                            {recommendation.alternates.map(
                                                (program) => (
                                                    <p
                                                        key={program.id}
                                                        className="mt-1 text-sm text-muted-foreground"
                                                    >
                                                        Alternative: {program.name}
                                                    </p>
                                                ),
                                            )}
                                        </section>
                                    ),
                                )
                            )}
                            <p className="text-xs text-muted-foreground">
                                CSWDO welfare officers verify eligibility and
                                finalize official program enrollment.
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
