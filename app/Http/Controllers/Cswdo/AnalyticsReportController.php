<?php

namespace App\Http\Controllers\Cswdo;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\Household;
use App\Models\HouseholdMember;
use App\Models\ProgramAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsReportController extends Controller
{
    public function index(Request $request): Response
    {
        // 1. City-wide Summary Metrics
        $totalHouseholds = Household::count();
        $highPriority = Household::where('vulnerability_level', 'High Priority')->count();
        $moderatePriority = Household::where('vulnerability_level', 'Moderate Priority')->count();
        $lowPriority = Household::where('vulnerability_level', 'Low Priority')->count();

        $totalMembers = Household::sum('total_members');
        $totalDependents = Household::sum('dependents_count');
        $total4ps = Household::where('is_4ps_beneficiary', true)->count();
        $totalPwd = Household::where('has_pwd_member', true)->count();
        $totalSeniors = Household::where('has_senior_member', true)->count();
        $totalOscy = Household::sum('out_of_school_youth_count');

        // 2. Program Interventions Funnel
        $totalAssignments = ProgramAssignment::count();
        $pendingAssignments = ProgramAssignment::where('status', 'Pending Review')->count();
        $approvedAssignments = ProgramAssignment::where('status', 'Approved')->count();
        $disbursedAssignments = ProgramAssignment::where('status', 'Disbursed')->count();
        $completedAssignments = ProgramAssignment::where('status', 'Completed')->count();
        $totalGrantsDisbursed = ProgramAssignment::whereIn('status', ['Disbursed', 'Completed'])->sum('grant_amount');

        // 3. Per-Barangay Distribution (all 26 barangays)
        $barangayBreakdown = Barangay::withCount([
            'households as total_households',
            'households as high_priority' => fn ($q) => $q->where('vulnerability_level', 'High Priority'),
            'households as moderate_priority' => fn ($q) => $q->where('vulnerability_level', 'Moderate Priority'),
            'households as low_priority' => fn ($q) => $q->where('vulnerability_level', 'Low Priority'),
        ])->get()->map(function ($b) {
            $interventions = ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $b->id))->count();
            $completed = ProgramAssignment::whereHas('household', fn ($q) => $q->where('barangay_id', $b->id))->where('status', 'Completed')->count();

            return [
                'id' => $b->id,
                'name' => $b->name,
                'code' => $b->code,
                'district_zone' => $b->district_zone,
                'total_households' => $b->total_households,
                'high_priority' => $b->high_priority,
                'moderate_priority' => $b->moderate_priority,
                'low_priority' => $b->low_priority,
                'total_interventions' => $interventions,
                'completed_interventions' => $completed,
            ];
        });

        // 4. Youth Breakdown
        $minorsCount = HouseholdMember::where('youth_bracket', 'minors_15_17')->count();
        $youngAdultsCount = HouseholdMember::where('youth_bracket', 'youth_18_30')->count();
        $alsRecommended = HouseholdMember::where('als_recommended', true)->count();
        $tesdaRecommended = HouseholdMember::where('tesda_recommended', true)->count();

        // 5. Living Conditions Deprivation Stats
        $lightHousingCount = Household::where('housing_material', 'like', '%Makeshift%')
            ->orWhere('housing_material', 'like', '%Light%')
            ->orWhere('housing_material', 'like', '%Wood%')
            ->count();

        $unsafeWaterCount = Household::where('water_source', 'like', '%Unsafe%')
            ->orWhere('water_source', 'like', '%Dug%')
            ->orWhere('water_source', 'like', '%Surface%')
            ->count();

        $openSanitationCount = Household::where('sanitation_facility', 'like', '%None%')
            ->orWhere('sanitation_facility', 'like', '%Open%')
            ->orWhere('sanitation_facility', 'like', '%Shared%')
            ->count();

        return Inertia::render('cswdo/reports/index', [
            'metrics' => [
                'total_households' => $totalHouseholds,
                'high_priority' => $highPriority,
                'moderate_priority' => $moderatePriority,
                'low_priority' => $lowPriority,
                'total_members' => $totalMembers,
                'total_dependents' => $totalDependents,
                'total_4ps' => $total4ps,
                'total_pwd' => $totalPwd,
                'total_seniors' => $totalSeniors,
                'total_oscy' => $totalOscy,
                'total_grants_disbursed' => $totalGrantsDisbursed,
            ],
            'interventionsFunnel' => [
                'total' => $totalAssignments,
                'pending' => $pendingAssignments,
                'approved' => $approvedAssignments,
                'disbursed' => $disbursedAssignments,
                'completed' => $completedAssignments,
            ],
            'youthBreakdown' => [
                'minors_15_17' => $minorsCount,
                'young_adults_18_30' => $youngAdultsCount,
                'als_recommended' => $alsRecommended,
                'tesda_recommended' => $tesdaRecommended,
            ],
            'deprivations' => [
                'housing_fragile' => $lightHousingCount,
                'unsafe_water' => $unsafeWaterCount,
                'unimproved_sanitation' => $openSanitationCount,
            ],
            'barangayBreakdown' => $barangayBreakdown,
        ]);
    }
}
