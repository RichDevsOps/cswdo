<?php

namespace App\Services\Poverty;

use App\Models\SurveySubmission;
use UnexpectedValueException;

class AlkireFosterStatisticsService
{
    /**
     * @return array{
     *     assessed_submissions: int,
     *     poor_submissions: int,
     *     headcount_ratio: float,
     *     intensity: float,
     *     mpi: float,
     *     indicators: array<int, array{
     *         key: string,
     *         label: string,
     *         triggered_count: int,
     *         censored_count: int,
     *         censored_contribution: float
     *     }>
     * }
     */
    public function summarize(): array
    {
        $indicatorDefinitions = config('poverty.indicators', []);
        $indicatorMetrics = [];

        foreach ($indicatorDefinitions as $key => $definition) {
            $indicatorMetrics[$key] = [
                'key' => $key,
                'label' => $definition['label'] ?? str_replace('_', ' ', ucfirst($key)),
                'triggered_count' => 0,
                'censored_count' => 0,
                'censored_contribution_total' => 0.0,
            ];
        }

        $assessedSubmissions = 0;
        $poorSubmissions = 0;
        $censoredScoreTotal = 0.0;

        $submissions = SurveySubmission::query()
            ->whereNotNull('decision_cutoffs')
            ->select([
                'deprivation_flags',
                'indicator_weights',
                'weighted_contributions',
                'censored_deprivation_flags',
                'weighted_score',
                'censored_score',
                'is_mpi_poor',
            ])
            ->cursor();

        foreach ($submissions as $submission) {
            $deprivationFlags = $submission->deprivation_flags;
            $weightedContributions = $submission->weighted_contributions;
            $censoredFlags = $submission->censored_deprivation_flags;

            if (! is_array($deprivationFlags) || ! is_array($weightedContributions) || ! is_array($censoredFlags)) {
                throw new UnexpectedValueException('An assessed submission is missing its stored Alkire-Foster indicator results.');
            }

            $assessedSubmissions++;
            $isPoor = (bool) $submission->is_mpi_poor;
            $censoredScore = (float) ($submission->censored_score ?? ($isPoor ? $submission->weighted_score : 0));
            $censoredScoreTotal += $censoredScore;

            if ($isPoor) {
                $poorSubmissions++;
            }

            foreach ($indicatorMetrics as $key => &$metric) {
                if ($deprivationFlags[$key] ?? false) {
                    $metric['triggered_count']++;
                }

                if ($censoredFlags[$key] ?? false) {
                    $metric['censored_count']++;
                    $metric['censored_contribution_total'] += (float) ($weightedContributions[$key] ?? 0);
                }
            }
            unset($metric);
        }

        $headcountRatio = $assessedSubmissions === 0
            ? 0.0
            : $poorSubmissions / $assessedSubmissions;
        $intensity = $poorSubmissions === 0
            ? 0.0
            : $censoredScoreTotal / $poorSubmissions;
        $indicators = [];

        foreach ($indicatorMetrics as $metric) {
            $indicators[] = [
                'key' => $metric['key'],
                'label' => $metric['label'],
                'triggered_count' => $metric['triggered_count'],
                'censored_count' => $metric['censored_count'],
                'censored_contribution' => $assessedSubmissions === 0
                    ? 0.0
                    : round($metric['censored_contribution_total'] / $assessedSubmissions, 6),
            ];
        }

        return [
            'assessed_submissions' => $assessedSubmissions,
            'poor_submissions' => $poorSubmissions,
            'headcount_ratio' => round($headcountRatio, 6),
            'intensity' => round($intensity, 6),
            'mpi' => round($headcountRatio * $intensity, 6),
            'indicators' => $indicators,
        ];
    }
}
