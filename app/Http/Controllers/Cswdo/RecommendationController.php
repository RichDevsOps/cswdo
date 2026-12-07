<?php

namespace App\Http\Controllers\Cswdo;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\Household;
use App\Models\HouseholdMember;
use App\Models\ProgramAssignment;
use App\Models\WelfareProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RecommendationController extends Controller
{
    public function index(Request $request): Response
    {
        $ageGroupTab = $request->input('tab', 'minors_15_17'); // 'minors_15_17' or 'youth_18_30'

        $barangays = Barangay::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        // Minors Query (15 to 17): ALS and educational subsidies
        $minorsQuery = HouseholdMember::with(['household.barangay', 'programAssignments.program'])
            ->where('is_youth', true)
            ->where('youth_bracket', 'minors_15_17');

        // Young Adults Query (18 to 30): TESDA and livelihood grants
        $youngAdultsQuery = HouseholdMember::with(['household.barangay', 'programAssignments.program'])
            ->where('is_youth', true)
            ->where('youth_bracket', 'youth_18_30');

        if ($barangayId = $request->input('barangay_id')) {
            $minorsQuery->whereHas('household', fn ($q) => $q->where('barangay_id', $barangayId));
            $youngAdultsQuery->whereHas('household', fn ($q) => $q->where('barangay_id', $barangayId));
        }

        if ($recommendationFilter = $request->input('filter')) {
            if ($recommendationFilter === 'als') {
                $minorsQuery->where('als_recommended', true);
            } elseif ($recommendationFilter === 'tesda') {
                $youngAdultsQuery->where('tesda_recommended', true);
            }
        }

        $minors = $minorsQuery->paginate(15, ['*'], 'minors_page')->withQueryString();
        $youngAdults = $youngAdultsQuery->paginate(15, ['*'], 'youth_page')->withQueryString();

        // Available welfare programs for quick assignment
        $welfarePrograms = WelfareProgram::where('is_active', true)->get();

        // Aggregate stats
        $alsTotal = HouseholdMember::where('als_recommended', true)->count();
        $tesdaTotal = HouseholdMember::where('tesda_recommended', true)->count();
        $minorCountTotal = HouseholdMember::where('youth_bracket', 'minors_15_17')->count();
        $youngAdultTotal = HouseholdMember::where('youth_bracket', 'youth_18_30')->count();

        return Inertia::render('cswdo/recommendations/index', [
            'activeTab' => $ageGroupTab,
            'minors' => $minors,
            'youngAdults' => $youngAdults,
            'barangays' => $barangays,
            'welfarePrograms' => $welfarePrograms,
            'stats' => [
                'als_recommended_total' => $alsTotal,
                'tesda_recommended_total' => $tesdaTotal,
                'minors_total' => $minorCountTotal,
                'young_adults_total' => $youngAdultTotal,
            ],
            'filters' => $request->only(['tab', 'barangay_id', 'filter']),
        ]);
    }

    public function assign(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'household_id' => ['required', 'exists:households,id'],
            'household_member_id' => ['nullable', 'exists:household_members,id'],
            'welfare_program_id' => ['required', 'exists:welfare_programs,id'],
            'grant_amount' => ['nullable', 'numeric', 'min:0'],
            'approval_notes' => ['nullable', 'string', 'max:500'],
        ]);

        $program = WelfareProgram::findOrFail($validated['welfare_program_id']);

        $assignment = ProgramAssignment::create([
            'household_id' => $validated['household_id'],
            'household_member_id' => $validated['household_member_id'] ?? null,
            'welfare_program_id' => $program->id,
            'status' => 'Approved',
            'grant_amount' => $validated['grant_amount'] ?? $program->standard_grant_amount,
            'batch_reference' => 'DGS-BAT-'.date('Ymd').'-'.strtoupper(bin2hex(random_bytes(2))),
            'approval_notes' => $validated['approval_notes'] ?? 'Automated AI recommendation approved by '.auth()->user()->name,
            'approved_by' => auth()->id(),
            'assigned_at' => now(),
        ]);

        // Increment enrolled slots
        $program->increment('slots_enrolled');

        // Update household assistance status
        $household = Household::find($validated['household_id']);
        if ($household) {
            $household->update([
                'assistance_status' => 'Enrolled: '.$program->name,
            ]);
        }

        return redirect()->back()->with('success', "Assigned and approved for {$program->name}!");
    }
}
