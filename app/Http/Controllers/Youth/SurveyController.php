<?php

namespace App\Http\Controllers\Youth;

use App\Http\Controllers\Controller;
use App\Models\SurveySubmission;
use App\Services\Poverty\AlkireFosterDecisionSupportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SurveyController extends Controller
{
    public function create(): Response
    {
        $questions = collect(config('poverty.indicators', []))
            ->map(fn (array $indicator): array => [
                'name' => $indicator['answer_key'],
                'label' => $indicator['question'],
                'options' => collect($indicator['options'])
                    ->map(fn (string $label, string $value): array => [
                        'value' => $value,
                        'label' => $label,
                    ])
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();

        return Inertia::render('youth/survey', [
            'questions' => $questions,
        ]);
    }

    public function store(Request $request, AlkireFosterDecisionSupportService $decisionSupport): RedirectResponse
    {
        $rules = [];

        foreach (config('poverty.indicators', []) as $indicator) {
            $rules[$indicator['answer_key']] = [
                'required',
                Rule::in(array_keys($indicator['options'])),
            ];
        }

        $validated = $request->validate($rules);

        $user = $request->user();
        $age = $user->birthdate?->age;

        if ($age === null || $age < 15 || $age > 30) {
            return back()->withErrors([
                'birthdate' => 'Only respondents aged 15 to 30 may submit a youth profile.',
            ]);
        }

        $evaluation = $decisionSupport->evaluate($validated, $age);
        $submission = SurveySubmission::create([
            'user_id' => $user->id,
            'submitted_at' => today(),
            'age_at_submission' => $age,
            ...$evaluation,
            'answers' => $validated,
            'assistance_status' => 'Pending CSWDO Review',
        ]);

        return redirect()->route('dashboard')->with([
            'success' => 'Your profile was submitted. A CSWDO welfare officer will review any suggested assistance.',
            'highPrioritySubmissionId' => $submission->vulnerability_tier === 'High Priority'
                ? $submission->id
                : null,
        ]);
    }
}
