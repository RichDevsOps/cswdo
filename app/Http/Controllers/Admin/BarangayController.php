<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BarangayController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Barangay::withCount(['households', 'users'])
            ->withCount([
                'households as high_priority_count' => fn ($q) => $q->where('vulnerability_level', 'High Priority'),
                'households as moderate_priority_count' => fn ($q) => $q->where('vulnerability_level', 'Moderate Priority'),
                'households as low_priority_count' => fn ($q) => $q->where('vulnerability_level', 'Low Priority'),
            ])
            ->orderBy('name');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('district_zone', 'like', "%{$search}%")
                    ->orWhere('captain_name', 'like', "%{$search}%");
            });
        }

        if ($district = $request->input('district_zone')) {
            $query->where('district_zone', $district);
        }

        $barangays = $query->paginate(20)->withQueryString();
        $districts = Barangay::distinct()->pluck('district_zone')->filter()->values();

        return Inertia::render('admin/barangays/index', [
            'barangays' => $barangays,
            'districts' => $districts,
            'filters' => $request->only(['search', 'district_zone']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', 'unique:barangays,code'],
            'district_zone' => ['required', 'string', 'max:255'],
            'captain_name' => ['nullable', 'string', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:50'],
            'estimated_population' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $validated['is_active'] = $request->boolean('is_active', true);

        Barangay::create($validated);

        return redirect()->back()->with('success', 'Barangay added to master list.');
    }

    public function update(Request $request, Barangay $barangay): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', Rule::unique('barangays')->ignore($barangay->id)],
            'district_zone' => ['required', 'string', 'max:255'],
            'captain_name' => ['nullable', 'string', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:50'],
            'estimated_population' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $validated['is_active'] = $request->boolean('is_active', true);

        $barangay->update($validated);

        return redirect()->back()->with('success', 'Barangay updated successfully.');
    }

    public function destroy(Barangay $barangay): RedirectResponse
    {
        if ($barangay->households()->exists()) {
            return redirect()->back()->with('error', 'Cannot delete barangay with profiled households.');
        }

        $barangay->delete();

        return redirect()->back()->with('success', 'Barangay removed from master list.');
    }
}
