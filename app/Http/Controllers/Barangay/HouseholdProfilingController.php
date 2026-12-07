<?php

namespace App\Http\Controllers\Barangay;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\Household;
use App\Models\HouseholdMember;
use App\Services\MachineLearning\XGBoostVulnerabilityClassifier;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class HouseholdProfilingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Strictly scoped to user's assigned barangay (unless SuperAdmin/CSWDO is testing)
        $barangayId = $user->barangay_id;
        $barangay = $barangayId ? Barangay::find($barangayId) : Barangay::first();

        $query = Household::with(['members'])
            ->where('barangay_id', $barangay->id)
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('household_code', 'like', "%{$search}%")
                    ->orWhere('head_first_name', 'like', "%{$search}%")
                    ->orWhere('head_last_name', 'like', "%{$search}%")
                    ->orWhere('purok_sitio', 'like', "%{$search}%");
            });
        }

        if ($level = $request->input('vulnerability_level')) {
            $query->where('vulnerability_level', $level);
        }

        $households = $query->paginate(15)->withQueryString();

        return Inertia::render('barangay/profiling/index', [
            'households' => $households,
            'assignedBarangay' => $barangay,
            'filters' => $request->only(['search', 'vulnerability_level']),
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();
        $barangayId = $user->barangay_id ?: Barangay::value('id');
        $barangay = Barangay::findOrFail($barangayId);

        // Generate next suggested household code
        $count = Household::where('barangay_id', $barangay->id)->count() + 1;
        $codeSuggestion = 'HH-DGS-'.$barangay->code.'-'.str_pad((string) $count, 4, '0', STR_PAD_LEFT);

        return Inertia::render('barangay/profiling/create', [
            'barangay' => $barangay,
            'codeSuggestion' => $codeSuggestion,
        ]);
    }

    public function store(Request $request, XGBoostVulnerabilityClassifier $classifier): RedirectResponse
    {
        $user = $request->user();
        $barangayId = $user->barangay_id ?: Barangay::value('id');

        $validated = $request->validate([
            'household_code' => ['required', 'string', 'unique:households,household_code'],
            'purok_sitio' => ['required', 'string', 'max:255'],
            'street_address' => ['nullable', 'string', 'max:255'],
            // Household Head Information
            'head_first_name' => ['required', 'string', 'max:255'],
            'head_middle_name' => ['nullable', 'string', 'max:255'],
            'head_last_name' => ['required', 'string', 'max:255'],
            'head_suffix' => ['nullable', 'string', 'max:50'],
            'head_gender' => ['required', 'string', 'max:20'],
            'head_civil_status' => ['required', 'string', 'max:50'],
            'head_birthdate' => ['required', 'date'],
            'head_contact_number' => ['nullable', 'string', 'max:50'],
            'head_occupation' => ['nullable', 'string', 'max:255'],
            'head_employment_status' => ['required', 'string', 'max:100'],
            // Socioeconomic & Living Indicators
            'monthly_income' => ['required', 'numeric', 'min:0'],
            'total_members' => ['required', 'integer', 'min:1'],
            'dependents_count' => ['required', 'integer', 'min:0'],
            'housing_material' => ['required', 'string', 'max:100'],
            'water_source' => ['required', 'string', 'max:100'],
            'sanitation_facility' => ['required', 'string', 'max:100'],
            'electricity_source' => ['required', 'string', 'max:100'],
            'is_4ps_beneficiary' => ['boolean'],
            'is_indigenous_people' => ['boolean'],
            'ip_tribe_name' => ['nullable', 'string', 'max:100'],
            'has_pwd_member' => ['boolean'],
            'has_senior_member' => ['boolean'],
            'is_solo_parent' => ['boolean'],
            // Family & Youth Members
            'members' => ['array'],
            'members.*.first_name' => ['required', 'string', 'max:255'],
            'members.*.middle_name' => ['nullable', 'string', 'max:255'],
            'members.*.last_name' => ['required', 'string', 'max:255'],
            'members.*.relationship_to_head' => ['required', 'string', 'max:100'],
            'members.*.gender' => ['required', 'string', 'max:20'],
            'members.*.birthdate' => ['required', 'date'],
            'members.*.school_attendance' => ['required', 'string', 'max:100'],
            'members.*.highest_educational_attainment' => ['required', 'string', 'max:100'],
            'members.*.employment_status' => ['required', 'string', 'max:100'],
            'members.*.is_pwd' => ['boolean'],
        ]);

        return DB::transaction(function () use ($validated, $barangayId, $user, $classifier) {
            $totalMembers = max(1, (int) $validated['total_members']);
            $perCapitaIncome = round($validated['monthly_income'] / $totalMembers, 2);

            $household = Household::create([
                'household_code' => $validated['household_code'],
                'barangay_id' => $barangayId,
                'purok_sitio' => $validated['purok_sitio'],
                'street_address' => $validated['street_address'] ?? null,
                'head_first_name' => $validated['head_first_name'],
                'head_middle_name' => $validated['head_middle_name'] ?? null,
                'head_last_name' => $validated['head_last_name'],
                'head_suffix' => $validated['head_suffix'] ?? null,
                'head_gender' => $validated['head_gender'],
                'head_civil_status' => $validated['head_civil_status'],
                'head_birthdate' => $validated['head_birthdate'],
                'head_contact_number' => $validated['head_contact_number'] ?? null,
                'head_occupation' => $validated['head_occupation'] ?? null,
                'head_employment_status' => $validated['head_employment_status'],
                'monthly_income' => $validated['monthly_income'],
                'per_capita_income' => $perCapitaIncome,
                'housing_material' => $validated['housing_material'],
                'water_source' => $validated['water_source'],
                'sanitation_facility' => $validated['sanitation_facility'],
                'electricity_source' => $validated['electricity_source'],
                'is_4ps_beneficiary' => $validated['is_4ps_beneficiary'] ?? false,
                'is_indigenous_people' => $validated['is_indigenous_people'] ?? false,
                'ip_tribe_name' => $validated['ip_tribe_name'] ?? null,
                'has_pwd_member' => $validated['has_pwd_member'] ?? false,
                'has_senior_member' => $validated['has_senior_member'] ?? false,
                'is_solo_parent' => $validated['is_solo_parent'] ?? false,
                'total_members' => $totalMembers,
                'dependents_count' => $validated['dependents_count'],
                'created_by' => $user->id,
                'assistance_status' => 'Not Enrolled',
            ]);

            // Save household members
            if (! empty($validated['members'])) {
                foreach ($validated['members'] as $m) {
                    $age = Carbon::parse($m['birthdate'])->age;
                    $isYouth = ($age >= 15 && $age <= 30);
                    $youthBracket = match (true) {
                        $age >= 15 && $age <= 17 => 'minors_15_17',
                        $age >= 18 && $age <= 30 => 'youth_18_30',
                        default => 'other',
                    };

                    HouseholdMember::create([
                        'household_id' => $household->id,
                        'first_name' => $m['first_name'],
                        'middle_name' => $m['middle_name'] ?? null,
                        'last_name' => $m['last_name'],
                        'relationship_to_head' => $m['relationship_to_head'],
                        'gender' => $m['gender'],
                        'birthdate' => $m['birthdate'],
                        'age' => $age,
                        'civil_status' => 'Single',
                        'school_attendance' => $m['school_attendance'],
                        'highest_educational_attainment' => $m['highest_educational_attainment'],
                        'employment_status' => $m['employment_status'],
                        'is_pwd' => $m['is_pwd'] ?? false,
                        'is_youth' => $isYouth,
                        'youth_bracket' => $youthBracket,
                    ]);
                }
            }

            // Execute XGBoost Classification Algorithm (1.4.1 & 1.4.2)
            $prediction = $classifier->classifyHousehold($household);

            $household->update([
                'vulnerability_score' => $prediction['vulnerability_score'],
                'vulnerability_level' => $prediction['vulnerability_level'],
                'ml_confidence' => $prediction['ml_confidence'],
                'ml_indicators_breakdown' => $prediction['indicators_breakdown'],
                'triaged_at' => now(),
            ]);

            return redirect()->route('barangay.profiling.index')->with(
                'success',
                "Household {$household->household_code} successfully profiled and triaged as '{$prediction['vulnerability_level']}' by XGBoost."
            );
        });
    }

    public function edit(Household $household): Response
    {
        $user = auth()->user();
        if (! $user->hasFullJurisdiction() && $household->barangay_id !== $user->barangay_id) {
            abort(403, 'Unauthorized access to household outside your assigned barangay jurisdiction.');
        }

        $household->load('members');

        return Inertia::render('barangay/profiling/edit', [
            'household' => $household,
        ]);
    }

    public function update(Request $request, Household $household, XGBoostVulnerabilityClassifier $classifier): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasFullJurisdiction() && $household->barangay_id !== $user->barangay_id) {
            abort(403, 'Unauthorized access to household outside your assigned barangay jurisdiction.');
        }

        $validated = $request->validate([
            'purok_sitio' => ['required', 'string', 'max:255'],
            'street_address' => ['nullable', 'string', 'max:255'],
            'head_first_name' => ['required', 'string', 'max:255'],
            'head_middle_name' => ['nullable', 'string', 'max:255'],
            'head_last_name' => ['required', 'string', 'max:255'],
            'head_suffix' => ['nullable', 'string', 'max:50'],
            'head_gender' => ['required', 'string', 'max:20'],
            'head_civil_status' => ['required', 'string', 'max:50'],
            'head_birthdate' => ['required', 'date'],
            'head_contact_number' => ['nullable', 'string', 'max:50'],
            'head_occupation' => ['nullable', 'string', 'max:255'],
            'head_employment_status' => ['required', 'string', 'max:100'],
            'monthly_income' => ['required', 'numeric', 'min:0'],
            'total_members' => ['required', 'integer', 'min:1'],
            'dependents_count' => ['required', 'integer', 'min:0'],
            'housing_material' => ['required', 'string', 'max:100'],
            'water_source' => ['required', 'string', 'max:100'],
            'sanitation_facility' => ['required', 'string', 'max:100'],
            'electricity_source' => ['required', 'string', 'max:100'],
            'is_4ps_beneficiary' => ['boolean'],
            'is_indigenous_people' => ['boolean'],
            'ip_tribe_name' => ['nullable', 'string', 'max:100'],
            'has_pwd_member' => ['boolean'],
            'has_senior_member' => ['boolean'],
            'is_solo_parent' => ['boolean'],
        ]);

        $totalMembers = max(1, (int) $validated['total_members']);
        $validated['per_capita_income'] = round($validated['monthly_income'] / $totalMembers, 2);
        $validated['updated_by'] = $user->id;

        $household->update($validated);

        // Re-run XGBoost classification
        $prediction = $classifier->classifyHousehold($household);

        $household->update([
            'vulnerability_score' => $prediction['vulnerability_score'],
            'vulnerability_level' => $prediction['vulnerability_level'],
            'ml_confidence' => $prediction['ml_confidence'],
            'ml_indicators_breakdown' => $prediction['indicators_breakdown'],
            'triaged_at' => now(),
        ]);

        return redirect()->route('barangay.profiling.index')->with('success', "Household {$household->household_code} updated and re-evaluated successfully.");
    }

    public function destroy(Household $household): RedirectResponse
    {
        $user = auth()->user();
        if (! $user->hasFullJurisdiction() && $household->barangay_id !== $user->barangay_id) {
            abort(403, 'Unauthorized access to household outside your assigned barangay jurisdiction.');
        }

        $code = $household->household_code;
        $household->delete();

        return redirect()->back()->with('success', "Household {$code} deleted successfully.");
    }
}
