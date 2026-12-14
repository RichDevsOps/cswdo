import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';
import { store } from '@/actions/App/Http/Controllers/Youth/SurveyController';

type SurveyQuestion = {
    name: string;
    label: string;
    options: Array<{ value: string; label: string }>;
};

export default function YouthSurvey({
    questions,
}: {
    questions: SurveyQuestion[];
}) {
    return (
        <>
            <Head title="Youth Poverty Profile" />
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-6">
                <Link
                    href={dashboard()}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to my dashboard
                </Link>

                <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        <ClipboardList className="size-4" />
                        Youth poverty profile
                    </div>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                        Tell us about your current situation
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Your answers are used to calculate a deterministic
                        decision-support score and suggest relevant programs.
                        A CSWDO welfare officer verifies eligibility and makes
                        all official enrollment decisions.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Profile questions</CardTitle>
                        <CardDescription>
                            Please answer based on your current circumstances.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form
                            {...store.form()}
                            disableWhileProcessing
                            className="flex flex-col gap-6"
                        >
                            {({ errors, processing }) => (
                                <>
                                    {questions.map((question) => (
                                        <div
                                            key={question.name}
                                            className="grid gap-2"
                                        >
                                            <Label htmlFor={question.name}>
                                                {question.label}
                                            </Label>
                                            <select
                                                id={question.name}
                                                name={question.name}
                                                required
                                                defaultValue=""
                                                className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"
                                            >
                                                <option value="" disabled>
                                                    Select an answer
                                                </option>
                                                {question.options.map((option) => (
                                                    <option
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError
                                                message={
                                                    errors[question.name]
                                                }
                                            />
                                        </div>
                                    ))}

                                    <InputError message={errors.birthdate} />

                                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                                        Suggestions are not a guarantee of
                                        assistance. CSWDO staff review every
                                        submission and confirm program
                                        eligibility.
                                    </div>

                                    <Button type="submit" disabled={processing}>
                                        {processing
                                            ? 'Submitting…'
                                            : 'Submit my profile'}
                                    </Button>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </main>
        </>
    );
}
