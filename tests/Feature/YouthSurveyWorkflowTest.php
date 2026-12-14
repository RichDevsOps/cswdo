<?php

use App\Models\Barangay;
use App\Models\SurveySubmission;
use App\Models\User;
use App\Models\WelfareProgram;
use App\Models\PovertyThresholdSetting;
use Inertia\Testing\AssertableInertia as Assert;

function createProgram(string $code, string $name, string $category, string $ageGroup): WelfareProgram
{
    return WelfareProgram::create([
        'name' => $name,
        'code' => $code,
        'category' => $category,
        'target_age_group' => $ageGroup,
        'standard_grant_amount' => 0,
        'slots_available' => 10,
        'slots_enrolled' => 0,
        'is_active' => true,
    ]);
}

function createYouthAccount(int $age): User
{
    $barangay = Barangay::create([
        'name' => 'Survey Barangay '.$age,
        'code' => 'BRGY-SURVEY-'.$age,
        'district_zone' => 'Survey Zone',
    ]);

    return User::factory()->create([
        'role' => 'youth',
        'birthdate' => today()->subYears($age)->toDateString(),
        'barangay_id' => $barangay->id,
    ]);
}

function youthSurveyAnswers(array $overrides = []): array
{
    return array_replace([
        'school_attendance' => 'attending',
        'education_attainment' => 'college_or_higher',
        'employment_status' => 'employed',
        'food_security' => 'secure',
        'housing_condition' => 'durable',
        'housing_tenure' => 'secure',
        'water_source' => 'safe',
        'sanitation_facility' => 'improved',
        'electricity_access' => 'connected',
    ], $overrides);
}

test('high priority survey submission stores the deterministic score and opens tailored recommendations', function () {
    $youth = createYouthAccount(16);
    $primaryProgram = createProgram(
        'ALS-PRIMARY',
        'Alternative Learning System',
        'educational_subsidy',
        'minors_15_17',
    );
    $alternateProgram = createProgram(
        'ALS-ALTERNATE',
        'DepEd Balik-Aral Support',
        'educational_subsidy',
        'minors_15_17',
    );

    $answers = youthSurveyAnswers([
        'school_attendance' => 'not_attending',
        'education_attainment' => 'no_formal_education',
        'employment_status' => 'unemployed',
        'food_security' => 'severe_insecurity',
        'housing_condition' => 'makeshift',
        'housing_tenure' => 'insecure',
        'water_source' => 'unsafe',
        'sanitation_facility' => 'unimproved',
        'electricity_access' => 'no_access',
    ]);
    $response = $this->actingAs($youth)->post(route('youth.survey.store'), $answers);

    $submission = SurveySubmission::firstOrFail();
    $response->assertRedirect(route('dashboard', absolute: false))
        ->assertSessionHas('highPrioritySubmissionId', $submission->id);

    expect($submission->weighted_score)->toBe(1.0)
        ->and($submission->vulnerability_tier)->toBe('High Priority')
        ->and($submission->is_mpi_poor)->toBeTrue()
        ->and($submission->censored_score)->toBe(1.0)
        ->and($submission->weighted_contributions['out_of_school'])->toBe($submission->indicator_weights['out_of_school'])
        ->and(array_sum($submission->indicator_weights))->toBe(1.0)
        ->and(array_sum($submission->censored_deprivation_flags))->toBe(9)
        ->and($submission->deprivation_flags)->toBe([
            'out_of_school' => true,
            'low_education' => true,
            'unemployed' => true,
            'food_insecure' => true,
            'poor_housing' => true,
            'insecure_housing_tenure' => true,
            'unsafe_water' => true,
            'poor_sanitation' => true,
            'no_electricity' => true,
        ]);

    $educationRecommendation = collect($submission->recommended_interventions)
        ->firstWhere('indicator', 'out_of_school');

    expect($educationRecommendation['primary']['id'])->toBe($primaryProgram->id)
        ->and($educationRecommendation['alternates'][0]['id'])->toBe($alternateProgram->id);

    $this->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/youth')
            ->where('highPrioritySubmission.id', $submission->id)
            ->where('highPrioritySubmission.age_bracket', '15-17'),
        );
});

test('moderate and low priority submissions do not open the high priority modal', function (array $answers, string $tier, float $score) {
    $youth = createYouthAccount(22);

    $response = $this->actingAs($youth)->post(route('youth.survey.store'), $answers);
    $submission = SurveySubmission::firstOrFail();

    $response->assertRedirect(route('dashboard', absolute: false))
        ->assertSessionMissing('highPrioritySubmissionId');

    expect($submission->vulnerability_tier)->toBe($tier)
        ->and($submission->weighted_score)->toBe($score);

    $this->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/youth')
            ->where('highPrioritySubmission', null),
        );
})->with([
    'moderate priority' => [
        [
            ...youthSurveyAnswers([
                'school_attendance' => 'not_attending',
                'employment_status' => 'unemployed',
                'food_security' => 'moderate_insecurity',
            ]),
        ],
        'Moderate Priority',
        0.333333,
    ],
    'low priority' => [
        youthSurveyAnswers(),
        'Low Priority',
        0.0,
    ],
]);

test('only youth respondents can access and submit the survey', function () {
    $cswdoUser = User::factory()->create(['role' => 'cswdo_admin']);

    $this->actingAs($cswdoUser)
        ->get(route('youth.survey.create'))
        ->assertForbidden();

    $this->post(route('youth.survey.store'), [])
        ->assertForbidden();
});

test('survey validation rejects unsupported categorical answers without persisting a submission', function () {
    $youth = createYouthAccount(18);

    $this->actingAs($youth)
        ->post(route('youth.survey.store'), [
            ...youthSurveyAnswers(['school_attendance' => 'unknown']),
        ])
        ->assertSessionHasErrors('school_attendance');

    expect(SurveySubmission::count())->toBe(0);
});

test('survey evaluation uses configured non-monetary cutoffs and ignores income values', function () {
    $youth = createYouthAccount(20);
    PovertyThresholdSetting::create([
        'key' => 'af_indicator_weight_out_of_school',
        'label' => 'School attendance weight',
        'value' => 3,
        'unit' => 'Relative weight',
        'category' => 'MPI Decision Support',
    ]);
    PovertyThresholdSetting::create([
        'key' => 'af_deprivation_cutoff_poor_housing',
        'label' => 'Housing material cutoff',
        'value' => 0.5,
        'unit' => 'Severity cutoff',
        'category' => 'MPI Decision Support',
    ]);

    $this->actingAs($youth)
        ->post(route('youth.survey.store'), [
            ...youthSurveyAnswers([
                'school_attendance' => 'not_attending',
                'housing_condition' => 'vulnerable',
            ]),
            'monthly_income' => 1000000,
        ])
        ->assertRedirect(route('dashboard', absolute: false));

    $submission = SurveySubmission::firstOrFail();

    expect($submission->deprivation_flags['out_of_school'])->toBeTrue()
        ->and($submission->deprivation_flags['poor_housing'])->toBeTrue()
        ->and($submission->indicator_weights['out_of_school'])->toBe(3 / 11)
        ->and($submission->answers)->not->toHaveKey('monthly_income');
});
