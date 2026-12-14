<?php

namespace App\Http\Controllers\Barangay;

use App\Http\Controllers\Controller;
use App\Models\SurveySubmission;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class YouthMonitoringController extends Controller
{
    public function index(Request $request): Response
    {
        $barangayId = $request->user()->barangay_id;

        abort_if($barangayId === null, 403, 'A barangay assignment is required.');

        $filters = $request->validate([
            'vulnerability_tier' => ['nullable', Rule::in(['High Priority', 'Moderate Priority', 'Low Priority'])],
            'age_bracket' => ['nullable', Rule::in(['15-17', '18-30'])],
        ]);

        $query = SurveySubmission::query()
            ->with(['respondent:id,name,birthdate,barangay_id'])
            ->whereHas('respondent', fn ($respondents) => $respondents->where('barangay_id', $barangayId));

        if (isset($filters['vulnerability_tier'])) {
            $query->where('vulnerability_tier', $filters['vulnerability_tier']);
        }

        if (isset($filters['age_bracket'])) {
            $query->where('age_bracket', $filters['age_bracket']);
        }

        $submissions = $query
            ->latest('submitted_at')
            ->latest('id')
            ->paginate(20)
            ->through(fn (SurveySubmission $submission): array => [
                'id' => $submission->id,
                'submitted_at' => $submission->submitted_at->toDateString(),
                'age_at_submission' => $submission->age_at_submission,
                'age_bracket' => $submission->age_bracket,
                'vulnerability_tier' => $submission->vulnerability_tier,
                'deprivation_flags' => $submission->deprivation_flags,
                'assistance_status' => $submission->assistance_status,
                'respondent' => [
                    'name' => $submission->respondent->name,
                ],
            ]);

        return Inertia::render('barangay/youth/index', [
            'submissions' => $submissions,
            'barangay' => $request->user()->barangay->only(['id', 'name', 'code']),
            'filters' => [
                'vulnerability_tier' => $filters['vulnerability_tier'] ?? '',
                'age_bracket' => $filters['age_bracket'] ?? '',
            ],
        ]);
    }

    public function residents(Request $request): Response
    {
        $barangayId = $request->user()->barangay_id;

        abort_if($barangayId === null, 403, 'A barangay assignment is required.');

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'age_bracket' => ['nullable', Rule::in(['15-17', '18-30'])],
            'survey_status' => ['nullable', Rule::in(['surveyed', 'not_surveyed'])],
        ]);

        $query = User::query()
            ->where('role', 'youth')
            ->where('barangay_id', $barangayId)
            ->withCount('surveySubmissions')
            ->with(['surveySubmissions' => fn ($submissions) => $submissions->latest('submitted_at')->latest('id')->limit(1)]);

        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone_number', 'like', "%{$search}%");
            });
        }

        if (($filters['survey_status'] ?? '') === 'surveyed') {
            $query->whereHas('surveySubmissions');
        } elseif (($filters['survey_status'] ?? '') === 'not_surveyed') {
            $query->whereDoesntHave('surveySubmissions');
        }

        if (($filters['age_bracket'] ?? '') === '15-17') {
            $query->whereDate('birthdate', '>', today()->subYears(18)->toDateString())
                ->whereDate('birthdate', '<=', today()->subYears(15)->toDateString());
        } elseif (($filters['age_bracket'] ?? '') === '18-30') {
            $query->whereDate('birthdate', '<=', today()->subYears(18)->toDateString())
                ->whereDate('birthdate', '>=', today()->subYears(31)->addDay()->toDateString());
        }

        $residents = $query
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(function (User $resident): array {
                $age = $resident->birthdate?->age;
                $ageBracket = match (true) {
                    $age !== null && $age >= 15 && $age <= 17 => '15-17',
                    $age !== null && $age >= 18 && $age <= 30 => '18-30',
                    default => null,
                };
                $latestSubmission = $resident->surveySubmissions->first();

                return [
                    'id' => $resident->id,
                    'name' => $resident->name,
                    'email' => $resident->email,
                    'phone_number' => $resident->phone_number,
                    'birthdate' => $resident->birthdate?->toDateString(),
                    'age' => $age,
                    'age_bracket' => $ageBracket,
                    'is_active' => (bool) $resident->is_active,
                    'email_verified' => $resident->email_verified_at !== null,
                    'has_submitted' => $resident->survey_submissions_count > 0,
                    'submissions_count' => $resident->survey_submissions_count,
                    'assistance_status' => $latestSubmission?->assistance_status,
                    'last_submitted_at' => $latestSubmission?->submitted_at?->toDateString(),
                    'registered_at' => $resident->created_at?->toDateString(),
                ];
            });

        return Inertia::render('barangay/residents/index', [
            'residents' => $residents,
            'barangay' => $request->user()->barangay->only(['id', 'name', 'code']),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'age_bracket' => $filters['age_bracket'] ?? '',
                'survey_status' => $filters['survey_status'] ?? '',
            ],
        ]);
    }
}
