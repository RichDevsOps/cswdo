<?php

namespace App\Services\Poverty;

use App\Models\PovertyThresholdSetting;
use App\Models\WelfareProgram;
use InvalidArgumentException;
use LogicException;
use UnexpectedValueException;

class AlkireFosterDecisionSupportService
{
    /**
     * @param  array<string, string>  $answers
     * @return array{
     *     age_bracket: string,
     *     deprivation_flags: array<string, bool>,
     *     indicator_weights: array<string, float>,
     *     indicator_cutoffs: array<string, float>,
     *     weighted_contributions: array<string, float>,
     *     censored_deprivation_flags: array<string, bool>,
     *     weighted_score: float,
     *     censored_score: float,
     *     decision_cutoffs: array{poverty: float, moderate_priority: float, high_priority: float},
     *     is_mpi_poor: bool,
     *     vulnerability_tier: string,
     *     recommended_interventions: array<int, array<string, mixed>>
     * }
     */
    public function evaluate(array $answers, int $age): array
    {
        $ageBracket = $age <= 17 ? '15-17' : '18-30';
        $indicators = config('poverty.indicators', []);

        if ($indicators === []) {
            throw new LogicException('At least one non-monetary poverty indicator must be configured.');
        }

        $settingKeys = [
            'af_poverty_cutoff',
            'af_moderate_priority_cutoff',
            'af_high_priority_cutoff',
        ];

        foreach (array_keys($indicators) as $indicator) {
            $settingKeys[] = "af_indicator_weight_{$indicator}";
            $settingKeys[] = "af_deprivation_cutoff_{$indicator}";
        }

        $settings = PovertyThresholdSetting::query()
            ->whereIn('key', $settingKeys)
            ->pluck('value', 'key')
            ->map(fn (mixed $value): float => (float) $value)
            ->all();

        $configuredWeights = [];
        $indicatorCutoffs = [];
        $deprivationFlags = [];

        foreach ($indicators as $indicator => $definition) {
            $weight = $settings["af_indicator_weight_{$indicator}"] ?? (float) $definition['default_weight'];
            $cutoff = $settings["af_deprivation_cutoff_{$indicator}"] ?? (float) $definition['default_cutoff'];
            $answerKey = $definition['answer_key'];
            $answer = $answers[$answerKey] ?? null;
            $severity = $definition['severity'];

            if (! is_float($weight) && ! is_int($weight)) {
                throw new UnexpectedValueException("The configured weight for '{$indicator}' is invalid.");
            }

            if (! is_finite((float) $weight) || $weight <= 0) {
                throw new UnexpectedValueException("The configured weight for '{$indicator}' must be greater than 0.");
            }

            if (! is_finite($cutoff) || $cutoff < 0 || $cutoff > 1) {
                throw new UnexpectedValueException("The deprivation cutoff for '{$indicator}' must be between 0 and 1.");
            }

            if (! is_string($answer) || ! array_key_exists($answer, $severity)) {
                throw new InvalidArgumentException("A valid '{$answerKey}' answer is required to evaluate '{$indicator}'.");
            }

            $configuredWeights[$indicator] = (float) $weight;
            $indicatorCutoffs[$indicator] = $cutoff;
            $deprivationFlags[$indicator] = $severity[$answer] >= $cutoff;
        }

        $totalWeight = array_sum($configuredWeights);

        if (! is_finite($totalWeight) || $totalWeight <= 0) {
            throw new LogicException('Configured indicator weights must have a positive total.');
        }

        $indicatorWeights = [];
        $lastIndicator = array_key_last($configuredWeights);
        $normalizedWeightTotal = 0.0;

        foreach ($configuredWeights as $indicator => $weight) {
            $normalizedWeight = $indicator === $lastIndicator
                ? 1.0 - $normalizedWeightTotal
                : $weight / $totalWeight;

            $indicatorWeights[$indicator] = $normalizedWeight;
            $normalizedWeightTotal += $normalizedWeight;
        }

        $weightedContributions = [];

        foreach ($deprivationFlags as $indicator => $isDeprived) {
            $weightedContributions[$indicator] = $indicatorWeights[$indicator] * (int) $isDeprived;
        }

        $weightedScore = round(array_sum($weightedContributions), 6);
        $moderateCutoff = $settings['af_moderate_priority_cutoff'] ?? 0.25;
        $highCutoff = $settings['af_high_priority_cutoff'] ?? 0.5;
        $povertyCutoff = $settings['af_poverty_cutoff'] ?? 0.3333;

        foreach ([
            'poverty' => $povertyCutoff,
            'moderate priority' => $moderateCutoff,
            'high priority' => $highCutoff,
        ] as $label => $cutoff) {
            if (! is_finite($cutoff) || $cutoff < 0 || $cutoff > 1) {
                throw new UnexpectedValueException("The {$label} cutoff must be between 0 and 1.");
            }
        }

        if ($moderateCutoff >= $highCutoff) {
            throw new LogicException('The moderate priority cutoff must be lower than the high priority cutoff.');
        }

        $isMpiPoor = $weightedScore >= $povertyCutoff;
        $censoredDeprivationFlags = [];

        foreach ($deprivationFlags as $indicator => $isDeprived) {
            $censoredDeprivationFlags[$indicator] = $isMpiPoor && $isDeprived;
        }

        $vulnerabilityTier = match (true) {
            $weightedScore >= $highCutoff => 'High Priority',
            $weightedScore >= $moderateCutoff => 'Moderate Priority',
            default => 'Low Priority',
        };

        return [
            'age_bracket' => $ageBracket,
            'deprivation_flags' => $deprivationFlags,
            'indicator_weights' => $indicatorWeights,
            'indicator_cutoffs' => $indicatorCutoffs,
            'weighted_contributions' => $weightedContributions,
            'censored_deprivation_flags' => $censoredDeprivationFlags,
            'weighted_score' => $weightedScore,
            'censored_score' => $isMpiPoor ? $weightedScore : 0.0,
            'decision_cutoffs' => [
                'poverty' => $povertyCutoff,
                'moderate_priority' => $moderateCutoff,
                'high_priority' => $highCutoff,
            ],
            'is_mpi_poor' => $isMpiPoor,
            'vulnerability_tier' => $vulnerabilityTier,
            'recommended_interventions' => $this->recommendInterventions($deprivationFlags, $ageBracket),
        ];
    }

    /**
     * @param  array<string, bool>  $deprivationFlags
     * @return array<int, array<string, mixed>>
     */
    private function recommendInterventions(array $deprivationFlags, string $ageBracket): array
    {
        $indicators = config('poverty.indicators', []);
        $activeIndicators = array_filter(
            $deprivationFlags,
            fn (bool $isDeprived): bool => $isDeprived,
        );

        if ($activeIndicators === []) {
            return [];
        }

        $categoriesByIndicator = [];
        $categories = [];

        foreach (array_keys($activeIndicators) as $indicator) {
            $definition = $indicators[$indicator];
            $matchedCategories = $definition['program_categories'][$ageBracket]
                ?? $definition['program_categories']['all']
                ?? [];
            $categoriesByIndicator[$indicator] = $matchedCategories;
            $categories = array_merge($categories, $matchedCategories);
        }

        $ageGroup = $ageBracket === '15-17' ? 'minors_15_17' : 'youth_18_30';
        $programs = WelfareProgram::query()
            ->where('is_active', true)
            ->whereIn('category', array_values(array_unique($categories)))
            ->whereIn('target_age_group', [$ageGroup, 'all_ages', 'families'])
            ->orderBy('id')
            ->get(['id', 'name', 'code', 'category', 'target_age_group']);

        $recommendations = [];
        foreach ($categoriesByIndicator as $indicator => $matchedCategories) {
            $indicatorPrograms = $programs
                ->whereIn('category', $matchedCategories)
                ->values();

            $recommendations[] = [
                'indicator' => $indicator,
                'primary' => $indicatorPrograms->first()?->toArray(),
                'alternates' => $indicatorPrograms->skip(1)->values()->toArray(),
            ];
        }

        return $recommendations;
    }
}
