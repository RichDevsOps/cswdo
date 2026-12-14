<?php

use App\Models\Barangay;
use App\Models\SurveySubmission;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))
        ->assertRedirect(route('login'));
});

test('super admins receive only their system administration dashboard data', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    User::factory()->create(['is_active' => false]);
    $youth = User::factory()->create(['role' => 'youth']);
    Barangay::create([
        'name' => 'Dashboard Barangay',
        'code' => 'BRGY-DASH-ADMIN',
        'district_zone' => 'Zone 1',
    ]);
    SurveySubmission::create([
        'user_id' => $youth->id,
        'submitted_at' => today(),
        'age_at_submission' => 20,
        'age_bracket' => '18-30',
        'answers' => [],
        'deprivation_flags' => ['out_of_school' => true],
        'indicator_weights' => ['out_of_school' => 1.0],
        'indicator_cutoffs' => ['out_of_school' => 1.0],
        'weighted_contributions' => ['out_of_school' => 1.0],
        'censored_deprivation_flags' => ['out_of_school' => true],
        'weighted_score' => 1.0,
        'censored_score' => 1.0,
        'decision_cutoffs' => [
            'poverty' => 0.3333,
            'moderate_priority' => 0.25,
            'high_priority' => 0.5,
        ],
        'is_mpi_poor' => true,
        'vulnerability_tier' => 'High Priority',
        'recommended_interventions' => [],
    ]);

    $this->actingAs($superAdmin)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/super-admin')
            ->where('systemSummary.total_users', 3)
            ->where('systemSummary.active_users', 2)
            ->where('systemSummary.deactivated_users', 1)
            ->where('systemSummary.total_barangays', 1)
            ->where('systemSummary.active_barangays', 1)
            ->where('systemSummary.total_submissions', 1)
            ->where('systemSummary.mpi_assessed_submissions', 1)
            ->where('priorityDistribution.0.count', 1)
            ->has('priorityDistribution', 3)
            ->has('monthlySubmissions', 6)
            ->where('monthlySubmissions.5.count', 1)
            ->where('mpiSummary.headcount_ratio', 1)
            ->where('mpiSummary.intensity', 1)
            ->where('mpiSummary.mpi', 1)
            ->missing('recentSubmissions')
            ->missing('summary'),
        );
});

test('cswdo users receive a city-wide operations dashboard', function () {
    $cswdoAdmin = User::factory()->create(['role' => 'cswdo_admin']);
    $youth = User::factory()->create(['role' => 'youth']);

    SurveySubmission::create([
        'user_id' => $youth->id,
        'submitted_at' => today(),
        'age_at_submission' => 20,
        'age_bracket' => '18-30',
        'answers' => [],
        'deprivation_flags' => [],
        'indicator_weights' => [],
        'weighted_score' => 0.5,
        'is_mpi_poor' => true,
        'vulnerability_tier' => 'High Priority',
        'recommended_interventions' => [],
    ]);

    $this->actingAs($cswdoAdmin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/cswdo')
            ->where('roleType', 'cswdo_admin')
            ->where('summary.total_profiles', 1)
            ->where('summary.high_priority', 1)
            ->missing('systemSummary'),
        );
});

test('barangay dashboards show only the assigned barangays recent youth records', function () {
    $barangayA = Barangay::create([
        'name' => 'Barangay Alpha',
        'code' => 'BRGY-DASH-A',
        'district_zone' => 'Zone A',
    ]);
    $barangayB = Barangay::create([
        'name' => 'Barangay Beta',
        'code' => 'BRGY-DASH-B',
        'district_zone' => 'Zone B',
    ]);
    $captain = User::factory()->create([
        'role' => 'barangay_captain',
        'barangay_id' => $barangayA->id,
    ]);
    $localYouth = User::factory()->create([
        'role' => 'youth',
        'barangay_id' => $barangayA->id,
    ]);
    $otherYouth = User::factory()->create([
        'role' => 'youth',
        'barangay_id' => $barangayB->id,
    ]);

    foreach ([$localYouth, $otherYouth] as $youth) {
        SurveySubmission::create([
            'user_id' => $youth->id,
            'submitted_at' => today(),
            'age_at_submission' => 16,
            'age_bracket' => '15-17',
            'answers' => [],
            'deprivation_flags' => ['out_of_school' => true],
            'indicator_weights' => ['out_of_school' => 0.25],
            'weighted_score' => 0.25,
            'is_mpi_poor' => false,
            'vulnerability_tier' => 'Moderate Priority',
            'recommended_interventions' => [],
        ]);
    }

    $this->actingAs($captain)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/barangay')
            ->where('barangay.id', $barangayA->id)
            ->where('summary.total', 1)
            ->has('recentSubmissions', 1)
            ->where('recentSubmissions.0.name', $localYouth->name)
            ->missing('recentSubmissions.1'),
        );
});

test('unassigned barangay captains are required to complete their profile before monitoring', function () {
    $captain = User::factory()->create(['role' => 'barangay_captain']);

    $this->actingAs($captain)
        ->get(route('dashboard'))
        ->assertRedirect(route('profile.completion.edit'));

    $this->get(route('barangay.youth.index'))
        ->assertRedirect(route('profile.completion.edit'));
});
