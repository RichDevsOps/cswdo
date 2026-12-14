<?php

use App\Models\Barangay;
use App\Models\PovertyThresholdSetting;
use App\Models\SurveySubmission;
use App\Models\User;
use App\Models\WelfareProgram;
use Inertia\Testing\AssertableInertia as Assert;

function createSurveySubmission(User $respondent, array $overrides = []): SurveySubmission
{
    $attributes = array_replace([
        'user_id' => $respondent->id,
        'submitted_at' => today(),
        'age_at_submission' => 20,
        'age_bracket' => '18-30',
        'answers' => [],
        'deprivation_flags' => [],
        'indicator_weights' => [],
        'indicator_cutoffs' => [],
        'weighted_contributions' => [],
        'censored_deprivation_flags' => [],
        'weighted_score' => 0.25,
        'censored_score' => 0.0,
        'decision_cutoffs' => [
            'poverty' => 0.3333,
            'moderate_priority' => 0.25,
            'high_priority' => 0.5,
        ],
        'is_mpi_poor' => false,
        'vulnerability_tier' => 'Moderate Priority',
        'recommended_interventions' => [],
    ], $overrides);
    $attributes['censored_score'] = $attributes['is_mpi_poor']
        ? $attributes['weighted_score']
        : 0.0;
    $attributes['censored_deprivation_flags'] = $attributes['is_mpi_poor']
        ? $attributes['deprivation_flags']
        : array_fill_keys(array_keys($attributes['deprivation_flags']), false);

    return SurveySubmission::create($attributes);
}

test('super admins manage system settings but cannot access welfare profiles', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    PovertyThresholdSetting::create([
        'key' => 'per_capita_poverty_threshold',
        'label' => 'Legacy income threshold',
        'value' => 2969,
        'unit' => 'PHP / person / month',
        'category' => 'PSA Poverty Benchmarks',
    ]);

    $this->actingAs($superAdmin)
        ->get(route('admin.users.index'))
        ->assertOk();

    $this->get(route('admin.thresholds.index'))
        ->assertOk()
        ->assertDontSee('per_capita_poverty_threshold')
        ->assertDontSee('PHP / person / month');

    $this->get(route('cswdo.youth.index'))
        ->assertForbidden();
});

test('super admins cannot configure overlapping priority cutoffs', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $moderateCutoff = PovertyThresholdSetting::create([
        'key' => 'af_moderate_priority_cutoff',
        'label' => 'Moderate priority cutoff',
        'value' => 0.25,
        'unit' => 'Weighted score',
        'category' => 'MPI Decision Support',
    ]);
    $highCutoff = PovertyThresholdSetting::create([
        'key' => 'af_high_priority_cutoff',
        'label' => 'High priority cutoff',
        'value' => 0.50,
        'unit' => 'Weighted score',
        'category' => 'MPI Decision Support',
    ]);

    $this->actingAs($superAdmin)
        ->put(route('admin.thresholds.update', $moderateCutoff), ['value' => 0.50])
        ->assertSessionHasErrors([
            'value' => 'The moderate priority cutoff must be lower than the high priority cutoff.',
        ]);

    expect($moderateCutoff->fresh()->value)->toBe(0.25);

    $this->put(route('admin.thresholds.update', $highCutoff), ['value' => 0.25])
        ->assertSessionHasErrors([
            'value' => 'The high priority cutoff must be greater than the moderate priority cutoff.',
        ]);

    expect($highCutoff->fresh()->value)->toBe(0.5);
});

test('cswdo staff can review submitted youth profiles and analytics', function () {
    $cswdoAdmin = User::factory()->create(['role' => 'cswdo_admin']);
    $respondent = User::factory()->create(['role' => 'youth']);
    createSurveySubmission($respondent, [
        'vulnerability_tier' => 'High Priority',
        'weighted_score' => 0.75,
        'is_mpi_poor' => true,
        'deprivation_flags' => ['food_insecure' => true],
    ]);

    $this->actingAs($cswdoAdmin)
        ->get(route('cswdo.youth.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('cswdo/youth/index')
            ->where('submissions.total', 1)
            ->where('submissions.data.0.vulnerability_tier', 'High Priority')
            ->where('submissions.data.0.deprivation_flags.food_insecure', true),
        );

    $this->get(route('cswdo.reports.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('cswdo/reports/summary')
            ->where('metrics.total_submissions', 1)
            ->where('metrics.high_priority', 1)
            ->where('metrics.mpi_assessed_submissions', 1)
            ->where('metrics.mpi_headcount_ratio', 1)
            ->where('metrics.mpi_intensity', 0.75)
            ->where('metrics.mpi_m0', 0.75),
        );
});

test('cswdo analytics calculates Alkire-Foster H, A, and M0 from censored scores', function () {
    $cswdoAdmin = User::factory()->create(['role' => 'cswdo_admin']);
    $records = [
        ['weighted_score' => 0.5, 'is_mpi_poor' => true],
        ['weighted_score' => 0.25, 'is_mpi_poor' => false],
        ['weighted_score' => 0.75, 'is_mpi_poor' => true],
        ['weighted_score' => 0.0, 'is_mpi_poor' => false],
    ];

    foreach ($records as $record) {
        createSurveySubmission(User::factory()->create(['role' => 'youth']), $record);
    }

    $this->actingAs($cswdoAdmin)
        ->get(route('cswdo.reports.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.mpi_assessed_submissions', 4)
            ->where('metrics.mpi_poor_submissions', 2)
            ->where('metrics.mpi_headcount_ratio', 0.5)
            ->where('metrics.mpi_intensity', 0.625)
            ->where('metrics.mpi_m0', 0.3125),
        );
});

test('barangay captains can only monitor their own youth submissions and cannot encode residents', function () {
    $barangayA = Barangay::create([
        'name' => 'Barangay Alpha',
        'code' => 'BRGY-ALPHA',
        'district_zone' => 'Zone A',
    ]);
    $barangayB = Barangay::create([
        'name' => 'Barangay Beta',
        'code' => 'BRGY-BETA',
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
    $outsideYouth = User::factory()->create([
        'role' => 'youth',
        'barangay_id' => $barangayB->id,
    ]);
    createSurveySubmission($localYouth, [
        'deprivation_flags' => ['out_of_school' => true],
    ]);
    createSurveySubmission($outsideYouth, [
        'deprivation_flags' => ['poor_housing' => true],
    ]);

    $this->actingAs($captain)
        ->get(route('barangay.youth.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('barangay/youth/index')
            ->where('barangay.id', $barangayA->id)
            ->where('submissions.total', 1)
            ->where('submissions.data.0.respondent.name', $localYouth->name)
            ->missing('submissions.data.1'),
        );

    $this->get('/barangay/profiling/create')->assertNotFound();
    $this->post('/barangay/profiling', [])->assertNotFound();
});

test('cswdo staff can assign only a recommended intervention after manual review', function () {
    $cswdoAdmin = User::factory()->create(['role' => 'cswdo_admin']);
    $respondent = User::factory()->create(['role' => 'youth']);
    $program = WelfareProgram::create([
        'name' => 'Youth Learning Support',
        'code' => 'TEST-EDU',
        'category' => 'educational_subsidy',
        'target_age_group' => 'minors_15_17',
        'standard_grant_amount' => 0,
        'slots_available' => 10,
        'slots_enrolled' => 0,
        'is_active' => true,
    ]);
    $submission = createSurveySubmission($respondent, [
        'age_at_submission' => 16,
        'age_bracket' => '15-17',
        'deprivation_flags' => ['out_of_school' => true],
        'recommended_interventions' => [[
            'indicator' => 'out_of_school',
            'primary' => ['id' => $program->id, 'name' => $program->name, 'code' => $program->code],
            'alternates' => [],
        ]],
    ]);

    $this->actingAs($cswdoAdmin)
        ->patch(route('cswdo.youth.update', $submission), [
            'assistance_status' => 'Approved',
            'assigned_program_id' => $program->id,
        ])
        ->assertRedirect();

    expect($submission->fresh()->assistance_status)->toBe('Approved')
        ->and($submission->fresh()->assigned_program_id)->toBe($program->id)
        ->and($submission->fresh()->reviewed_by)->toBe($cswdoAdmin->id);
});

test('cswdo staff cannot assign a program outside the rule-matched recommendations', function () {
    $cswdoAdmin = User::factory()->create(['role' => 'welfare_officer']);
    $respondent = User::factory()->create(['role' => 'youth']);
    $program = WelfareProgram::create([
        'name' => 'Unmatched Program',
        'code' => 'TEST-UNMATCHED',
        'category' => 'livelihood',
        'target_age_group' => 'youth_18_30',
        'standard_grant_amount' => 0,
        'slots_available' => 10,
        'slots_enrolled' => 0,
        'is_active' => true,
    ]);
    $submission = createSurveySubmission($respondent);

    $this->actingAs($cswdoAdmin)
        ->patch(route('cswdo.youth.update', $submission), [
            'assistance_status' => 'Approved',
            'assigned_program_id' => $program->id,
        ])
        ->assertSessionHasErrors('assigned_program_id');

    expect($submission->fresh()->assistance_status)
        ->toBe('Pending CSWDO Review')
        ->and($submission->fresh()->assigned_program_id)
        ->toBeNull();
});
