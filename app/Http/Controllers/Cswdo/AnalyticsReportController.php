<?php

namespace App\Http\Controllers\Cswdo;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\SurveySubmission;
use App\Services\Poverty\AlkireFosterStatisticsService;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsReportController extends Controller
{
    public function index(AlkireFosterStatisticsService $statistics): Response
    {
        $submissions = SurveySubmission::query();
        $totalSubmissions = (clone $submissions)->count();
        $mpiStatistics = $statistics->summarize();
        $priorityTiers = ['High Priority', 'Moderate Priority', 'Low Priority'];
        $tierCounts = [];

        foreach ($priorityTiers as $tier) {
            $tierCounts[$tier] = (clone $submissions)
                ->where('vulnerability_tier', $tier)
                ->count();
        }

        $barangayBreakdown = Barangay::query()
            ->where('is_active', true)
            ->withCount([
                'users as total_youth' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions'),
                'users as high_priority' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions', fn ($records) => $records->where('vulnerability_tier', 'High Priority')),
                'users as moderate_priority' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions', fn ($records) => $records->where('vulnerability_tier', 'Moderate Priority')),
                'users as low_priority' => fn ($users) => $users
                    ->where('role', 'youth')
                    ->whereHas('surveySubmissions', fn ($records) => $records->where('vulnerability_tier', 'Low Priority')),
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('cswdo/reports/summary', [
            'metrics' => [
                'total_submissions' => $totalSubmissions,
                'high_priority' => $tierCounts['High Priority'],
                'moderate_priority' => $tierCounts['Moderate Priority'],
                'low_priority' => $tierCounts['Low Priority'],
                'pending_review' => (clone $submissions)->where('assistance_status', 'Pending CSWDO Review')->count(),
                'age_15_17' => (clone $submissions)->where('age_bracket', '15-17')->count(),
                'age_18_30' => (clone $submissions)->where('age_bracket', '18-30')->count(),
                'mpi_assessed_submissions' => $mpiStatistics['assessed_submissions'],
                'mpi_poor_submissions' => $mpiStatistics['poor_submissions'],
                'mpi_headcount_ratio' => $mpiStatistics['headcount_ratio'],
                'mpi_intensity' => $mpiStatistics['intensity'],
                'mpi_m0' => $mpiStatistics['mpi'],
            ],
            'indicatorMetrics' => $mpiStatistics['indicators'],
            'barangayBreakdown' => $barangayBreakdown,
        ]);
    }
}
