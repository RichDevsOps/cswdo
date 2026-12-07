<?php

namespace App\Http\Controllers\Cswdo;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\Household;
use App\Models\WelfareProgram;
use App\Services\MachineLearning\XGBoostVulnerabilityClassifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HouseholdConsolidationController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Household::with(['barangay', 'members'])
            ->withCount([
                'members as youth_count' => fn ($q) => $q->where('is_youth', true),
                'members as minors_count' => fn ($q) => $q->where('youth_bracket', 'minors_15_17'),
                'members as young_adults_count' => fn ($q) => $q->where('youth_bracket', 'youth_18_30'),
                'members as als_count' => fn ($q) => $q->where('als_recommended', true),
                'members as tesda_count' => fn ($q) => $q->where('tesda_recommended', true),
            ]);

        // City-wide search
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('household_code', 'like', "%{$search}%")
                    ->orWhere('head_first_name', 'like', "%{$search}%")
                    ->orWhere('head_last_name', 'like', "%{$search}%")
                    ->orWhere('purok_sitio', 'like', "%{$search}%");
            });
        }

        // Filter by Vulnerability Score / Level
        if ($level = $request->input('vulnerability_level')) {
            $query->where('vulnerability_level', $level);
        }

        // Filter by Barangay Location (City-wide 26 barangays)
        if ($barangayId = $request->input('barangay_id')) {
            $query->where('barangay_id', $barangayId);
        }

        // Filter by Youth Age Bracket
        if ($youthBracket = $request->input('youth_bracket')) {
            if ($youthBracket === 'minors_15_17') {
                $query->where('minors_15_17_count', '>', 0);
            } elseif ($youthBracket === 'youth_18_30') {
                $query->where('young_adults_18_30_count', '>', 0);
            } elseif ($youthBracket === 'out_of_school') {
                $query->where('out_of_school_youth_count', '>', 0);
            }
        }

        // Filter by Assistance Status
        if ($status = $request->input('assistance_status')) {
            $query->where('assistance_status', $status);
        }

        // Sorting
        $sortField = $request->input('sort_by', 'vulnerability_score');
        $sortOrder = $request->input('sort_order', 'desc');
        $allowedSorts = ['vulnerability_score', 'monthly_income', 'total_members', 'created_at'];

        if (in_array($sortField, $allowedSorts, true)) {
            $query->orderBy($sortField, $sortOrder === 'asc' ? 'asc' : 'desc');
        } else {
            $query->orderByDesc('vulnerability_score');
        }

        $households = $query->paginate(15)->withQueryString();
        $barangays = Barangay::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('cswdo/households/index', [
            'households' => $households,
            'barangays' => $barangays,
            'filters' => $request->only([
                'search',
                'vulnerability_level',
                'barangay_id',
                'youth_bracket',
                'assistance_status',
                'sort_by',
                'sort_order',
            ]),
        ]);
    }

    public function show(Household $household): Response
    {
        $household->load([
            'barangay',
            'members' => fn ($q) => $q->orderBy('age'),
            'programAssignments.program',
            'programAssignments.member',
            'programAssignments.approvedByUser',
        ]);

        $availablePrograms = WelfareProgram::where('is_active', true)->get();

        return Inertia::render('cswdo/households/show', [
            'household' => $household,
            'availablePrograms' => $availablePrograms,
        ]);
    }

    public function reclassify(Household $household, XGBoostVulnerabilityClassifier $classifier): RedirectResponse
    {
        $prediction = $classifier->classifyHousehold($household);

        $household->update([
            'vulnerability_score' => $prediction['vulnerability_score'],
            'vulnerability_level' => $prediction['vulnerability_level'],
            'ml_confidence' => $prediction['ml_confidence'],
            'ml_indicators_breakdown' => $prediction['indicators_breakdown'],
            'triaged_at' => now(),
        ]);

        return redirect()->back()->with('success', "Household {$household->household_code} re-classified: {$prediction['vulnerability_level']} (Score: ".round($prediction['vulnerability_score'] * 100, 1).'%).');
    }
}
