<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Household;
use App\Models\MlModelRun;
use App\Models\PovertyThresholdSetting;
use App\Services\MachineLearning\XGBoostVulnerabilityClassifier;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MachineLearningController extends Controller
{
    public function index(XGBoostVulnerabilityClassifier $classifier): Response
    {
        $latestRun = MlModelRun::with('trainedByUser')->latest()->first();
        if (! $latestRun) {
            $latestRun = $classifier->trainOrEvaluateModel(auth()->user());
        }

        $allRuns = MlModelRun::with('trainedByUser')->latest()->limit(10)->get();

        $householdsCount = Household::count();
        $highPriorityCount = Household::where('vulnerability_level', 'High Priority')->count();
        $moderatePriorityCount = Household::where('vulnerability_level', 'Moderate Priority')->count();
        $lowPriorityCount = Household::where('vulnerability_level', 'Low Priority')->count();

        // Sample preprocessing breakdown of a household for preview
        $sampleHousehold = Household::with('members')->latest()->first();
        $sampleNormalized = $sampleHousehold ? $classifier->preprocessAndNormalize($sampleHousehold) : null;
        $sampleInference = $sampleHousehold ? $classifier->classifyHousehold($sampleHousehold) : null;

        $thresholdSettings = PovertyThresholdSetting::whereIn('key', [
            'per_capita_poverty_threshold',
            'per_capita_food_threshold',
            'xgboost_high_priority_cut',
            'xgboost_moderate_priority_cut',
        ])->get();

        return Inertia::render('admin/ml/index', [
            'latestRun' => $latestRun,
            'allRuns' => $allRuns,
            'stats' => [
                'total_households' => $householdsCount,
                'high_priority' => $highPriorityCount,
                'moderate_priority' => $moderatePriorityCount,
                'low_priority' => $lowPriorityCount,
            ],
            'sampleHousehold' => $sampleHousehold ? [
                'code' => $sampleHousehold->household_code,
                'head_name' => $sampleHousehold->head_full_name,
                'monthly_income' => $sampleHousehold->monthly_income,
                'total_members' => $sampleHousehold->total_members,
                'normalized' => $sampleNormalized,
                'inference' => $sampleInference,
            ] : null,
            'thresholdSettings' => $thresholdSettings,
        ]);
    }

    public function train(XGBoostVulnerabilityClassifier $classifier): RedirectResponse
    {
        $run = $classifier->trainOrEvaluateModel(auth()->user());

        return redirect()->back()->with('success', "XGBoost Tabular model {$run->model_version} re-trained and calibrated successfully!");
    }

    public function batchClassify(XGBoostVulnerabilityClassifier $classifier): RedirectResponse
    {
        $households = Household::with('members')->get();
        $count = 0;

        foreach ($households as $household) {
            $prediction = $classifier->classifyHousehold($household);

            $household->update([
                'vulnerability_score' => $prediction['vulnerability_score'],
                'vulnerability_level' => $prediction['vulnerability_level'],
                'ml_confidence' => $prediction['ml_confidence'],
                'ml_indicators_breakdown' => $prediction['indicators_breakdown'],
                'triaged_at' => now(),
            ]);

            $count++;
        }

        return redirect()->back()->with('success', "Successfully batch-classified {$count} households across Digos City using sequential gradient-boosted decision trees.");
    }
}
