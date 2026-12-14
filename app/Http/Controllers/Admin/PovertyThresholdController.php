<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PovertyThresholdSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PovertyThresholdController extends Controller
{
    public function index(): Response
    {
        $settings = PovertyThresholdSetting::query()
            ->whereNotIn('category', ['Machine Learning Parameters', 'PSA Poverty Benchmarks'])
            ->whereNotIn('key', [
                'per_capita_poverty_threshold',
                'per_capita_food_threshold',
                'monthly_family_poverty_threshold',
                'monthly_family_food_threshold',
            ])
            ->where('key', 'not like', 'af_weight_%')
            ->orderBy('category')
            ->orderBy('id')
            ->get();

        $categories = $settings->groupBy('category');

        return Inertia::render('admin/thresholds/index', [
            'settings' => $settings,
            'categories' => $categories,
        ]);
    }

    public function update(Request $request, PovertyThresholdSetting $setting): RedirectResponse
    {
        $valueRules = ['required', 'numeric', 'min:0'];

        if ($setting->category === 'MPI Decision Support') {
            $valueRules[] = 'max:1';

            if (str_starts_with($setting->key, 'af_indicator_weight_')) {
                $valueRules[] = 'min:0.0001';
            }
        }

        $validated = $request->validate([
            'value' => $valueRules,
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $value = (float) $validated['value'];

        if (
            $setting->key === 'af_moderate_priority_cutoff'
            && $value >= PovertyThresholdSetting::getValue('af_high_priority_cutoff', 0.5)
        ) {
            throw ValidationException::withMessages([
                'value' => 'The moderate priority cutoff must be lower than the high priority cutoff.',
            ]);
        }

        if (
            $setting->key === 'af_high_priority_cutoff'
            && $value <= PovertyThresholdSetting::getValue('af_moderate_priority_cutoff', 0.25)
        ) {
            throw ValidationException::withMessages([
                'value' => 'The high priority cutoff must be greater than the moderate priority cutoff.',
            ]);
        }

        if (
            $setting->key === 'af_poverty_cutoff'
            && $value === 0.0
        ) {
            throw ValidationException::withMessages([
                'value' => 'The multidimensional poverty cutoff must be greater than zero.',
            ]);
        }

        $setting->update($validated);

        return redirect()->back()->with('success', "Updated '{$setting->label}' threshold successfully.");
    }
}
