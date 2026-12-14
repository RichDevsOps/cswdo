<?php

namespace App\Http\Controllers\Cswdo;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\SurveySubmission;
use App\Models\WelfareProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class YouthProfileController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'vulnerability_tier' => ['nullable', Rule::in(['High Priority', 'Moderate Priority', 'Low Priority'])],
            'age_bracket' => ['nullable', Rule::in(['15-17', '18-30'])],
            'barangay_id' => ['nullable', 'integer', Rule::exists(Barangay::class, 'id')],
            'sort' => ['nullable', Rule::in(['priority', 'newest', 'oldest'])],
        ]);

        $query = SurveySubmission::query()
            ->with([
                'respondent:id,name,birthdate,barangay_id',
                'respondent.barangay:id,name',
                'assignedProgram:id,name,code',
            ]);

        if (isset($validated['vulnerability_tier'])) {
            $query->where('vulnerability_tier', $validated['vulnerability_tier']);
        }

        if (isset($validated['age_bracket'])) {
            $query->where('age_bracket', $validated['age_bracket']);
        }

        if (isset($validated['barangay_id'])) {
            $query->whereHas('respondent', fn ($users) => $users->where('barangay_id', $validated['barangay_id']));
        }

        match ($validated['sort'] ?? 'priority') {
            'oldest' => $query->oldest('submitted_at'),
            'newest' => $query->latest('submitted_at'),
            default => $query->orderByRaw("CASE vulnerability_tier WHEN 'High Priority' THEN 0 WHEN 'Moderate Priority' THEN 1 ELSE 2 END")
                ->latest('submitted_at'),
        };

        return Inertia::render('cswdo/youth/index', [
            'submissions' => $query->latest('id')->paginate(20)->withQueryString(),
            'barangays' => Barangay::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'programs' => WelfareProgram::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']),
            'filters' => [
                'vulnerability_tier' => $validated['vulnerability_tier'] ?? '',
                'age_bracket' => $validated['age_bracket'] ?? '',
                'barangay_id' => $validated['barangay_id'] ?? '',
                'sort' => $validated['sort'] ?? 'priority',
            ],
        ]);
    }

    public function update(Request $request, SurveySubmission $submission): RedirectResponse
    {
        $validated = $request->validate([
            'assistance_status' => [
                'required',
                Rule::in(['Pending CSWDO Review', 'Approved', 'In Progress', 'Completed', 'Not Eligible']),
            ],
            'assigned_program_id' => [
                Rule::requiredIf($request->input('assistance_status') === 'Approved'),
                'nullable',
                'integer',
                Rule::exists(WelfareProgram::class, 'id')->where('is_active', true),
            ],
        ]);

        if (isset($validated['assigned_program_id'])) {
            $eligibleProgramIds = collect($submission->recommended_interventions)
                ->flatMap(fn (array $recommendation): array => [
                    $recommendation['primary']['id'] ?? null,
                    ...collect($recommendation['alternates'] ?? [])->pluck('id')->all(),
                ])
                ->filter()
                ->map(fn (int $programId): int => $programId)
                ->all();

            if (! in_array((int) $validated['assigned_program_id'], $eligibleProgramIds, true)) {
                throw ValidationException::withMessages([
                    'assigned_program_id' => 'Select an intervention recommended for this respondent.',
                ]);
            }
        }

        $submission->update([
            'assistance_status' => $validated['assistance_status'],
            'assigned_program_id' => $validated['assigned_program_id'] ?? null,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        return back()->with('success', 'Youth profile review status updated.');
    }

    public function referral(SurveySubmission $submission): Response
    {
        $submission->load([
            'respondent:id,name,birthdate,barangay_id',
            'respondent.barangay:id,name',
            'assignedProgram:id,name,code',
            'reviewer:id,name',
        ]);

        return Inertia::render('cswdo/youth/referral', [
            'submission' => $submission,
        ]);
    }
}
