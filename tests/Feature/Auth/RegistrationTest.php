<?php

use App\Models\Barangay;
use App\Models\User;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $this->get(route('register'))
        ->assertOk();
});

test('eligible youth register into the youth role and are authenticated', function () {
    $barangay = Barangay::create([
        'name' => 'Registration Barangay',
        'code' => 'BRGY-REG',
        'district_zone' => 'Zone 1',
        'is_active' => true,
    ]);

    $response = $this->post(route('register.store'), [
        'name' => 'Test Youth',
        'email' => 'youth@example.com',
        'birthdate' => today()->subYears(20)->toDateString(),
        'barangay_id' => $barangay->id,
        'phone_number' => '09171234567',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
    $user = User::where('email', 'youth@example.com')->firstOrFail();

    expect($user->role)->toBe('youth')
        ->and($user->barangay_id)->toBe($barangay->id)
        ->and($user->birthdate->toDateString())->toBe(today()->subYears(20)->toDateString());
});

test('public registration cannot assign a privileged role', function () {
    $barangay = Barangay::create([
        'name' => 'Role Test Barangay',
        'code' => 'BRGY-ROLE',
        'district_zone' => 'Zone 1',
        'is_active' => true,
    ]);

    $this->post(route('register.store'), [
        'name' => 'Test Youth',
        'email' => 'role-test@example.com',
        'birthdate' => today()->subYears(18)->toDateString(),
        'barangay_id' => $barangay->id,
        'phone_number' => '09171234567',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'super_admin',
    ])->assertRedirect(route('dashboard', absolute: false));

    expect(User::where('email', 'role-test@example.com')->value('role'))
        ->toBe('youth');
});

test('registration rejects respondents outside ages 15 to 30', function (int $age) {
    $barangay = Barangay::create([
        'name' => 'Age Test '.$age,
        'code' => 'BRGY-AGE-'.$age,
        'district_zone' => 'Zone 1',
        'is_active' => true,
    ]);

    $this->post(route('register.store'), [
        'name' => 'Age Test User',
        'email' => "age-{$age}@example.com",
        'birthdate' => today()->subYears($age)->toDateString(),
        'barangay_id' => $barangay->id,
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasErrors('birthdate');

    expect(User::where('email', "age-{$age}@example.com")->exists())
        ->toBeFalse();
})->with([
    'younger than eligible range' => 14,
    'older than eligible range' => 31,
]);

test('registration rejects inactive barangays', function () {
    $barangay = Barangay::create([
        'name' => 'Inactive Barangay',
        'code' => 'BRGY-INACTIVE-REG',
        'district_zone' => 'Zone 1',
        'is_active' => false,
    ]);

    $this->post(route('register.store'), [
        'name' => 'Inactive Barangay Youth',
        'email' => 'inactive-youth@example.com',
        'birthdate' => today()->subYears(18)->toDateString(),
        'barangay_id' => $barangay->id,
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasErrors('barangay_id');
});

test('registration requires a contact number for a complete personal profile', function () {
    $barangay = Barangay::create([
        'name' => 'Contact Test Barangay',
        'code' => 'BRGY-CONTACT',
        'district_zone' => 'Zone 1',
        'is_active' => true,
    ]);

    $this->post(route('register.store'), [
        'name' => 'Contact Test User',
        'email' => 'contact-test@example.com',
        'birthdate' => today()->subYears(18)->toDateString(),
        'barangay_id' => $barangay->id,
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasErrors([
        'phone_number' => 'The phone number field is required.',
    ]);

    expect(User::where('email', 'contact-test@example.com')->exists())
        ->toBeFalse();
});
