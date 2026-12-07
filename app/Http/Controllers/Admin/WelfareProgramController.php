<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\WelfareProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WelfareProgramController extends Controller
{
    public function index(Request $request): Response
    {
        $query = WelfareProgram::withCount('assignments')->orderBy('category')->orderBy('name');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('funding_source', 'like', "%{$search}%");
            });
        }

        if ($category = $request->input('category')) {
            $query->where('category', $category);
        }

        if ($ageGroup = $request->input('target_age_group')) {
            $query->where('target_age_group', $ageGroup);
        }

        $programs = $query->paginate(15)->withQueryString();

        return Inertia::render('admin/programs/index', [
            'programs' => $programs,
            'filters' => $request->only(['search', 'category', 'target_age_group']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', 'unique:welfare_programs,code'],
            'category' => ['required', 'string', Rule::in(['educational_subsidy', 'skills_training', 'livelihood', 'welfare_relief', 'shelter_assistance'])],
            'target_age_group' => ['required', 'string', Rule::in(['minors_15_17', 'youth_18_30', 'all_ages', 'families', 'seniors'])],
            'description' => ['nullable', 'string'],
            'funding_source' => ['nullable', 'string', 'max:255'],
            'standard_grant_amount' => ['required', 'numeric', 'min:0'],
            'slots_available' => ['required', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);

        $validated['is_active'] = $request->boolean('is_active', true);

        WelfareProgram::create($validated);

        return redirect()->back()->with('success', 'Welfare/Livelihood program category created.');
    }

    public function update(Request $request, WelfareProgram $program): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', Rule::unique('welfare_programs')->ignore($program->id)],
            'category' => ['required', 'string', Rule::in(['educational_subsidy', 'skills_training', 'livelihood', 'welfare_relief', 'shelter_assistance'])],
            'target_age_group' => ['required', 'string', Rule::in(['minors_15_17', 'youth_18_30', 'all_ages', 'families', 'seniors'])],
            'description' => ['nullable', 'string'],
            'funding_source' => ['nullable', 'string', 'max:255'],
            'standard_grant_amount' => ['required', 'numeric', 'min:0'],
            'slots_available' => ['required', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);

        $validated['is_active'] = $request->boolean('is_active', true);

        $program->update($validated);

        return redirect()->back()->with('success', 'Welfare program updated successfully.');
    }

    public function destroy(WelfareProgram $program): RedirectResponse
    {
        if ($program->assignments()->exists()) {
            return redirect()->back()->with('error', 'Cannot delete program with existing beneficiary assignments.');
        }

        $program->delete();

        return redirect()->back()->with('success', 'Welfare program removed.');
    }
}
