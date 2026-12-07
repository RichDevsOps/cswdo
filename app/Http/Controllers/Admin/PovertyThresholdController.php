<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PovertyThresholdSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PovertyThresholdController extends Controller
{
    public function index(): Response
    {
        $settings = PovertyThresholdSetting::orderBy('category')->orderBy('id')->get();

        $categories = $settings->groupBy('category');

        return Inertia::render('admin/thresholds/index', [
            'settings' => $settings,
            'categories' => $categories,
        ]);
    }

    public function update(Request $request, PovertyThresholdSetting $setting): RedirectResponse
    {
        $validated = $request->validate([
            'value' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $setting->update($validated);

        return redirect()->back()->with('success', "Updated '{$setting->label}' threshold successfully.");
    }
}
