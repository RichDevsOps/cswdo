<?php

namespace App\Http\Controllers;

use App\Models\Barangay;
use App\Models\SurveySubmission;
use App\Models\User;
use App\Models\WelfareProgram;
use App\Services\Poverty\AlkireFosterStatisticsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request, AlkireFosterStatisticsService $statistics): Response
    {
        $user = $request->user();

        if ($user->role === 'youth') {
            return $this->renderYouthDashboard($request, $user);
        }

        if (in_array($user->role, ['barangay_captain', 'barangay_staff'], true)) {
            return $this->renderBarangayDashboard($request, $user);
        }

        if ($user->isSuperAdmin()) {
            return $this->renderSuperAdminDashboard($user, $statistics);
        }

        if ($user->hasFullJurisdiction()) {
            return $this->renderCswdoDashboard($user, $statistics);
        }

        abort(403, 'This account does not have a dashboard role.');
    }

    protected function renderSuperAdminDashboard(
        User $user,
        AlkireFosterStatisticsService $statistics,
    ): Response {
        $monthlyCounts = $this->buildMonthlySubmissions();

        $priorityCounts = SurveySubmission::query()
            ->selectRaw('vulnerability_tier, COUNT(*) as total')
            ->groupBy('vulnerability_tier')
            ->pluck('total', 'vulnerability_tier');
        $accountRoles = User::query()
            ->selectRaw('role, COUNT(*) as total')
            ->groupBy('role')
            ->orderBy('role')
            ->get()
            ->map(fn (object $role): array => [
                'label' => match ($role->role) {
                    'youth' => 'Youth respondents',
                    'barangay_captain' => 'Barangay captains',
                    'barangay_staff' => 'Barangay staff',
                    'cswdo_admin' => 'CSWDO administrators',
                    'welfare_officer' => 'Welfare officers',
                    'super_admin' => 'Super admins',
                    default => str($role->role)->replace('_', ' ')->title()->toString(),
                },
                'count' => (int) $role->total,
            ])
            ->values();
        $mpiSummary = $statistics->summarize();

        return Inertia::render('dashboard/super-admin', [
            'systemSummary' => [
                'total_users' => User::count(),
                'active_users' => User::where('is_active', true)->count(),
                'deactivated_users' => User::where('is_active', false)->count(),
                'total_barangays' => Barangay::count(),
                'active_barangays' => Barangay::where('is_active', true)->count(),
                'total_submissions' => SurveySubmission::count(),
                'mpi_assessed_submissions' => $mpiSummary['assessed_submissions'],
                'active_programs' => WelfareProgram::where('is_active', true)->count(),
            ],
            'priorityDistribution' => collect([
                'High Priority',
                'Moderate Priority',
                'Low Priority',
            ])->map(fn (string $tier): array => [
                'label' => $tier,
                'count' => (int) ($priorityCounts[$tier] ?? 0),
            ]),
            'accountRoleDistribution' => $accountRoles,
            'monthlySubmissions' => $monthlyCounts,
            'mpiSummary' => $mpiSummary,
        ]);
    }

    protected function renderCswdoDashboard(
        User $user,
        AlkireFosterStatisticsService $statistics,
    ): Response {
        $submissions = SurveySubmission::query();
        $highPriority = (clone $submissions)->where('vulnerability_tier', 'High Priority')->count();
        $moderatePriority = (clone $submissions)->where('vulnerability_tier', 'Moderate Priority')->count();
        $lowPriority = (clone $submissions)->where('vulnerability_tier', 'Low Priority')->count();

        $topBarangays = Barangay::query()
            ->where('is_active', true)
            ->withCount([
                'users as total_youth' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions'),
                'users as high_priority' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions', fn ($records) => $records->where('vulnerability_tier', 'High Priority')),
                'users as moderate_priority' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions', fn ($records) => $records->where('vulnerability_tier', 'Moderate Priority')),
                'users as low_priority' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions', fn ($records) => $records->where('vulnerability_tier', 'Low Priority')),
            ])
            ->orderByDesc('total_youth')
            ->orderBy('name')
            ->limit(6)
            ->get(['id', 'name', 'code'])
            ->map(fn (Barangay $barangay): array => [
                'id' => $barangay->id,
                'name' => $barangay->name,
                'code' => $barangay->code,
                'total_youth' => (int) $barangay->total_youth,
                'high_priority' => (int) $barangay->high_priority,
                'moderate_priority' => (int) $barangay->moderate_priority,
                'low_priority' => (int) $barangay->low_priority,
            ])
            ->values();

        return Inertia::render('dashboard/cswdo', [
            'roleType' => $user->role,
            'summary' => [
                'total_profiles' => (clone $submissions)->count(),
                'high_priority' => $highPriority,
                'moderate_priority' => $moderatePriority,
                'low_priority' => $lowPriority,
                'active_programs' => WelfareProgram::where('is_active', true)->count(),
                'pending_review' => (clone $submissions)->where('assistance_status', 'Pending CSWDO Review')->count(),
                'age_15_17' => (clone $submissions)->where('age_bracket', '15-17')->count(),
                'age_18_30' => (clone $submissions)->where('age_bracket', '18-30')->count(),
            ],
            'priorityDistribution' => [
                ['label' => 'High Priority', 'count' => $highPriority],
                ['label' => 'Moderate Priority', 'count' => $moderatePriority],
                ['label' => 'Low Priority', 'count' => $lowPriority],
            ],
            'monthlySubmissions' => $this->buildMonthlySubmissions(),
            'mpiSummary' => $statistics->summarize(),
            'topBarangays' => $topBarangays,
        ]);
    }

    /**
     * @return array<int, array{label: string, count: int}>
     */
    private function buildMonthlySubmissions(): array
    {
        $monthlyStart = now()->startOfMonth()->subMonths(5);
        $monthlyCounts = [];

        for ($offset = 0; $offset < 6; $offset++) {
            $month = $monthlyStart->copy()->addMonths($offset);
            $monthlyCounts[$month->format('Y-m')] = [
                'label' => $month->format('M'),
                'count' => 0,
            ];
        }

        foreach (
            SurveySubmission::query()
                ->whereDate('submitted_at', '>=', $monthlyStart->toDateString())
                ->whereDate('submitted_at', '<=', today()->toDateString())
                ->select('submitted_at')
                ->cursor() as $submission
        ) {
            $monthKey = $submission->submitted_at->format('Y-m');

            if (isset($monthlyCounts[$monthKey])) {
                $monthlyCounts[$monthKey]['count']++;
            }
        }

        return array_values($monthlyCounts);
    }

    protected function renderBarangayDashboard(Request $request, User $user): Response
    {
        $barangay = $user->barangay;

        if ($barangay === null) {
            abort(403, 'Your account must be assigned to a barangay.');
        }

        $submissions = SurveySubmission::query()
            ->whereHas('respondent', fn ($query) => $query->where('barangay_id', $barangay->id));
        $recentSubmissions = (clone $submissions)
            ->with('respondent:id,name')
            ->latest('submitted_at')
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(fn (SurveySubmission $submission): array => [
                'id' => $submission->id,
                'name' => $submission->respondent->name,
                'age_bracket' => $submission->age_bracket,
                'assistance_status' => $submission->assistance_status,
                'submitted_at' => $submission->submitted_at->toDateString(),
            ]);

        $residentUsers = User::query()
            ->where('role', 'youth')
            ->where('barangay_id', $barangay->id)
            ->withCount('surveySubmissions')
            ->with(['surveySubmissions' => fn ($query) => $query->latest('submitted_at')->latest('id')->limit(1)])
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone_number', 'birthdate', 'is_active', 'created_at'])
            ->map(function (User $resident): array {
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
                    'age' => $age,
                    'age_bracket' => $ageBracket,
                    'is_active' => (bool) $resident->is_active,
                    'has_submitted' => $resident->survey_submissions_count > 0,
                    'assistance_status' => $latestSubmission?->assistance_status,
                    'registered_at' => $resident->created_at?->toDateString(),
                ];
            })
            ->values();

        $registeredYouthCount = $residentUsers->where('is_active', true)->count();

        $assistanceStatusCounts = (clone $submissions)
            ->selectRaw('assistance_status, COUNT(*) as total')
            ->groupBy('assistance_status')
            ->pluck('total', 'assistance_status');

        $monthlyCounts = $this->buildMonthlySubmissionsForBarangay($barangay->id);

        return Inertia::render('dashboard/barangay', [
            'barangay' => $barangay,
            'summary' => [
                'registered_youth' => $registeredYouthCount,
                'total' => (clone $submissions)->count(),
                'age_15_17' => (clone $submissions)->where('age_bracket', '15-17')->count(),
                'age_18_30' => (clone $submissions)->where('age_bracket', '18-30')->count(),
            ],
            'monthlySubmissions' => $monthlyCounts,
            'assistanceBreakdown' => [
                ['label' => 'Pending CSWDO Review', 'count' => (int) ($assistanceStatusCounts['Pending CSWDO Review'] ?? 0)],
                ['label' => 'Approved', 'count' => (int) ($assistanceStatusCounts['Approved'] ?? 0)],
                ['label' => 'In Progress', 'count' => (int) ($assistanceStatusCounts['In Progress'] ?? 0)],
                ['label' => 'Completed', 'count' => (int) ($assistanceStatusCounts['Completed'] ?? 0)],
            ],
            'residentUsers' => $residentUsers,
            'recentSubmissions' => $recentSubmissions,
        ]);
    }

    /**
     * @return array<int, array{label: string, count: int}>
     */
    private function buildMonthlySubmissionsForBarangay(int $barangayId): array
    {
        $monthlyStart = now()->startOfMonth()->subMonths(5);
        $monthlyCounts = [];

        for ($offset = 0; $offset < 6; $offset++) {
            $month = $monthlyStart->copy()->addMonths($offset);
            $monthlyCounts[$month->format('Y-m')] = [
                'label' => $month->format('M'),
                'count' => 0,
            ];
        }

        foreach (
            SurveySubmission::query()
                ->whereHas('respondent', fn ($query) => $query->where('barangay_id', $barangayId))
                ->whereDate('submitted_at', '>=', $monthlyStart->toDateString())
                ->whereDate('submitted_at', '<=', today()->toDateString())
                ->select('submitted_at')
                ->cursor() as $submission
        ) {
            $monthKey = $submission->submitted_at->format('Y-m');

            if (isset($monthlyCounts[$monthKey])) {
                $monthlyCounts[$monthKey]['count']++;
            }
        }

        return array_values($monthlyCounts);
    }

    private function renderYouthDashboard(Request $request, User $user): Response
    {
        $submissions = $user->surveySubmissions()
            ->with('assignedProgram:id,name,code')
            ->latest('submitted_at')
            ->latest('id')
            ->get();

        $highPrioritySubmissionId = $request->session()->get('highPrioritySubmissionId');
        $highPrioritySubmission = $highPrioritySubmissionId
            ? $submissions->firstWhere('id', $highPrioritySubmissionId)
            : null;

        return Inertia::render('dashboard/youth', [
            'submissions' => $submissions,
            'highPrioritySubmission' => $highPrioritySubmission?->vulnerability_tier === 'High Priority'
                ? $highPrioritySubmission
                : null,
            'canSubmitSurvey' => $user->birthdate !== null
                && $user->birthdate->age >= 15
                && $user->birthdate->age <= 30,
        ]);
    }
}
