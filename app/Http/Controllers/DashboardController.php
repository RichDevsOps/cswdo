<?php

namespace App\Http\Controllers;

use App\Models\Barangay;
use App\Models\Household;
use App\Models\HouseholdMember;
use App\Models\MlModelRun;
use App\Models\ProgramAssignment;
use App\Models\User;
use App\Models\WelfareProgram;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        // City-wide or scoped depending on role
        if ($user->hasFullJurisdiction()) {
            return $this->renderAdminOrCswdoDashboard($user);
        }

        return $this->renderBarangayDashboard($user);
    }

    protected function renderAdminOrCswdoDashboard(User $user): Response
    {
        $totalHouseholds = Household::count();
        $highPriority = Household::where('vulnerability_level', 'High Priority')->count();
        $moderatePriority = Household::where('vulnerability_level', 'Moderate Priority')->count();
        $lowPriority = Household::where('vulnerability_level', 'Low Priority')->count();

        $latestMlRun = MlModelRun::latest()->first();
        $activePrograms = WelfareProgram::where('is_active', true)->count();
        $totalBeneficiariesEnrolled = ProgramAssignment::whereIn('status', ['Approved', 'Disbursed', 'Completed'])->count();

        $alsNeededCount = HouseholdMember::where('als_recommended', true)->count();
        $tesdaNeededCount = HouseholdMember::where('tesda_recommended', true)->count();

        $recentHouseholds = Household::with(['barangay'])
            ->latest()
            ->limit(6)
            ->get();

        $recentAssignments = ProgramAssignment::with(['household.barangay', 'program'])
            ->latest('assigned_at')
            ->limit(5)
            ->get();

        // Top 5 most vulnerable barangays
        $topVulnerableBarangays = Barangay::withCount([
            'households as high_priority_count' => fn ($q) => $q->where('vulnerability_level', 'High Priority'),
            'households as total_households',
        ])
            ->orderByDesc('high_priority_count')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'roleType' => $user->role,
            'summary' => [
                'total_households' => $totalHouseholds,
                'high_priority' => $highPriority,
                'moderate_priority' => $moderatePriority,
                'low_priority' => $lowPriority,
                'active_programs' => $activePrograms,
                'total_enrolled' => $totalBeneficiariesEnrolled,
                'als_recommendations' => $alsNeededCount,
                'tesda_recommendations' => $tesdaNeededCount,
            ],
            'mlModel' => $latestMlRun ? [
                'version' => $latestMlRun->model_version,
                'algorithm' => $latestMlRun->algorithm,
                'accuracy' => $latestMlRun->accuracy,
                'f1' => $latestMlRun->f1_macro,
                'updated_at' => $latestMlRun->created_at->diffForHumans(),
            ] : null,
            'recentHouseholds' => $recentHouseholds,
            'recentAssignments' => $recentAssignments,
            'topVulnerableBarangays' => $topVulnerableBarangays,
        ]);
    }

    protected function renderBarangayDashboard(User $user): Response
    {
        $barangay = ($user->barangay_id ? Barangay::find($user->barangay_id) : null)
            ?? Barangay::first()
            ?? Barangay::create([
                'name' => 'Cogon',
                'code' => 'BRGY-CGN',
                'district_zone' => 'Urban Central',
                'estimated_population' => 15000,
                'is_active' => true,
            ]);

        $totalHouseholds = Household::where('barangay_id', $barangay->id)->count();
        $highPriority = Household::where('barangay_id', $barangay->id)->where('vulnerability_level', 'High Priority')->count();
        $moderatePriority = Household::where('barangay_id', $barangay->id)->where('vulnerability_level', 'Moderate Priority')->count();
        $lowPriority = Household::where('barangay_id', $barangay->id)->where('vulnerability_level', 'Low Priority')->count();

        $youthMinors = HouseholdMember::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))
            ->where('youth_bracket', 'minors_15_17')
            ->count();

        $youthAdults = HouseholdMember::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))
            ->where('youth_bracket', 'youth_18_30')
            ->count();

        $alsCount = HouseholdMember::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))
            ->where('als_recommended', true)
            ->count();

        $tesdaCount = HouseholdMember::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))
            ->where('tesda_recommended', true)
            ->count();

        $assistanceStats = [
            'total' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->count(),
            'approved' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Approved')->count(),
            'disbursed' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Disbursed')->count(),
            'completed' => ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $barangay->id))->where('status', 'Completed')->count(),
        ];

        $recentHouseholds = Household::where('barangay_id', $barangay->id)
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'roleType' => $user->role,
            'barangay' => $barangay,
            'summary' => [
                'total_households' => $totalHouseholds,
                'high_priority' => $highPriority,
                'moderate_priority' => $moderatePriority,
                'low_priority' => $lowPriority,
                'youth_minors' => $youthMinors,
                'youth_adults' => $youthAdults,
                'als_recommendations' => $alsCount,
                'tesda_recommendations' => $tesdaCount,
            ],
            'assistanceStats' => $assistanceStats,
            'recentHouseholds' => $recentHouseholds,
        ]);
    }
}
