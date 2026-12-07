<?php

use App\Models\Barangay;
use App\Models\Household;
use App\Models\HouseholdMember;
use App\Models\PovertyThresholdSetting;
use App\Models\User;
use App\Services\MachineLearning\XGBoostVulnerabilityClassifier;

beforeEach(function () {
    // Ensure basic threshold setting exists
    PovertyThresholdSetting::updateOrCreate(
        ['key' => 'per_capita_poverty_threshold'],
        [
            'label' => 'Per Capita Poverty Threshold',
            'value' => 2969.00,
            'unit' => 'PHP',
            'category' => 'PSA Poverty Benchmarks',
        ]
    );

    PovertyThresholdSetting::updateOrCreate(
        ['key' => 'per_capita_food_threshold'],
        [
            'label' => 'Per Capita Food Threshold',
            'value' => 2072.00,
            'unit' => 'PHP',
            'category' => 'PSA Poverty Benchmarks',
        ]
    );
});

test('xgboost tabular classifier preprocesses inputs and categorizes high priority household', function () {
    $barangay = Barangay::firstOrCreate(
        ['code' => 'BRGY-TEST1'],
        ['name' => 'Test Barangay 1', 'district_zone' => 'Zone 1', 'estimated_population' => 5000, 'is_active' => true]
    );

    $household = Household::create([
        'household_code' => 'HH-TEST-0001',
        'barangay_id' => $barangay->id,
        'purok_sitio' => 'Purok 1',
        'head_first_name' => 'Juan',
        'head_last_name' => 'Dela Cruz',
        'head_gender' => 'Male',
        'head_civil_status' => 'Married',
        'head_birthdate' => '1980-01-01',
        'head_employment_status' => 'Unemployed / Jobless',
        'monthly_income' => 3000.00, // Very low income for 5 members -> High Priority
        'per_capita_income' => 600.00,
        'housing_material' => 'Makeshift / Salvaged / Scrap Materials',
        'water_source' => 'Unsafe Source / Dug Well / Surface River',
        'sanitation_facility' => 'None / Open Defecation',
        'electricity_source' => 'None / Kerosene Lamp / Battery',
        'total_members' => 5,
        'dependents_count' => 4,
        'has_pwd_member' => true,
    ]);

    // Add minor out-of-school member (15-17) and young adult member (18-30)
    HouseholdMember::create([
        'household_id' => $household->id,
        'first_name' => 'Maria',
        'last_name' => 'Dela Cruz',
        'relationship_to_head' => 'Child',
        'gender' => 'Female',
        'birthdate' => now()->subYears(16)->format('Y-m-d'),
        'age' => 16,
        'school_attendance' => 'Out of School (Dropped out)',
        'highest_educational_attainment' => 'High School Undergraduate',
        'employment_status' => 'Unemployed',
    ]);

    HouseholdMember::create([
        'household_id' => $household->id,
        'first_name' => 'Pedro',
        'last_name' => 'Dela Cruz',
        'relationship_to_head' => 'Child',
        'gender' => 'Male',
        'birthdate' => now()->subYears(22)->format('Y-m-d'),
        'age' => 22,
        'school_attendance' => 'Out of School (Dropped out)',
        'highest_educational_attainment' => 'High School Graduate',
        'employment_status' => 'Unemployed',
    ]);

    $classifier = new XGBoostVulnerabilityClassifier;
    $result = $classifier->classifyHousehold($household);

    expect($result['vulnerability_level'])->toBe('High Priority')
        ->and($result['vulnerability_score'])->toBeGreaterThanOrEqual(0.60)
        ->and($result['probabilities']['high'])->toBeGreaterThanOrEqual(0.50);

    // Verify automated youth recommendations
    $minor = $household->members()->where('age', 16)->first();
    $youngAdult = $household->members()->where('age', 22)->first();

    expect((bool) $minor->als_recommended)->toBeTrue()
        ->and((bool) $youngAdult->tesda_recommended)->toBeTrue();
});

test('super admin can access administrative and ML module', function () {
    $superAdmin = User::factory()->create([
        'role' => 'super_admin',
        'is_active' => true,
    ]);

    $this->actingAs($superAdmin)
        ->get(route('admin.users.index'))
        ->assertOk();

    $this->actingAs($superAdmin)
        ->get(route('admin.ml.index'))
        ->assertOk();

    $this->actingAs($superAdmin)
        ->get(route('admin.thresholds.index'))
        ->assertOk();
});

test('cswdo admin can access consolidated profiles and recommendations', function () {
    $cswdoAdmin = User::factory()->create([
        'role' => 'cswdo_admin',
        'is_active' => true,
    ]);

    $this->actingAs($cswdoAdmin)
        ->get(route('cswdo.households.index'))
        ->assertOk();

    $this->actingAs($cswdoAdmin)
        ->get(route('cswdo.recommendations.index'))
        ->assertOk();

    $this->actingAs($cswdoAdmin)
        ->get(route('cswdo.reports.index'))
        ->assertOk();
});

test('barangay staff is strictly scoped to assigned jurisdiction', function () {
    $barangayA = Barangay::firstOrCreate(
        ['code' => 'BRGY-A'],
        ['name' => 'Barangay Alpha', 'district_zone' => 'Zone A', 'estimated_population' => 4000, 'is_active' => true]
    );

    $barangayB = Barangay::firstOrCreate(
        ['code' => 'BRGY-B'],
        ['name' => 'Barangay Beta', 'district_zone' => 'Zone B', 'estimated_population' => 6000, 'is_active' => true]
    );

    $staffA = User::factory()->create([
        'role' => 'barangay_staff',
        'barangay_id' => $barangayA->id,
        'is_active' => true,
    ]);

    $householdInB = Household::create([
        'household_code' => 'HH-B-0001',
        'barangay_id' => $barangayB->id,
        'purok_sitio' => 'Purok 1',
        'head_first_name' => 'Roberto',
        'head_last_name' => 'Gomez',
        'head_gender' => 'Male',
        'head_civil_status' => 'Single',
        'head_birthdate' => '1990-01-01',
        'head_employment_status' => 'Employed',
        'monthly_income' => 25000,
        'per_capita_income' => 12500,
        'housing_material' => 'Concrete',
        'water_source' => 'Piped',
        'sanitation_facility' => 'Flush',
        'electricity_source' => 'Meter',
        'total_members' => 2,
        'dependents_count' => 0,
    ]);

    // Staff A cannot edit household in Barangay B (403 Forbidden)
    $this->actingAs($staffA)
        ->get(route('barangay.profiling.edit', $householdInB))
        ->assertForbidden();

    // Staff A cannot access Super Admin ML management (403 Forbidden)
    $this->actingAs($staffA)
        ->get(route('admin.ml.index'))
        ->assertForbidden();
});
