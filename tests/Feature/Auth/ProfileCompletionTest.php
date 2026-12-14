<?php

use App\Models\Barangay;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('successful login redirects an incomplete account to profile completion before the dashboard', function () {
    $user = User::factory()->create([
        'role' => 'cswdo_admin',
        'phone_number' => null,
    ]);

    $this->followingRedirects()
        ->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ])
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/complete-profile'),
        );

    $this->assertAuthenticatedAs($user);
});

test('users with incomplete contact information are redirected before accessing protected features', function () {
    $user = User::factory()->create([
        'role' => 'cswdo_admin',
        'phone_number' => null,
    ]);

    $this->actingAs($user)
        ->get(route('cswdo.youth.index'))
        ->assertRedirect(route('profile.completion.edit'));

    $this->get(route('profile.completion.edit'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/complete-profile')
            ->where('needsYouthDetails', false)
            ->where('needsBarangay', false),
        );

    $this->patch(route('profile.completion.update'), [
        'name' => $user->name,
        'email' => $user->email,
        'phone_number' => '09171234567',
    ])->assertRedirect(route('dashboard', absolute: false));

    expect($user->fresh()->phone_number)->toBe('09171234567')
        ->and($user->fresh()->hasCompleteProfile())->toBeTrue();
});

test('youth must complete age and barangay information before using youth services', function () {
    $barangay = Barangay::create([
        'name' => 'Profile Completion Barangay',
        'code' => 'BRGY-PROFILE-COMPLETE',
        'district_zone' => 'Zone 1',
        'is_active' => true,
    ]);
    $youth = User::factory()->create([
        'role' => 'youth',
        'birthdate' => null,
        'barangay_id' => null,
    ]);

    $this->actingAs($youth)
        ->get(route('youth.survey.create'))
        ->assertRedirect(route('profile.completion.edit'));

    $this->patch(route('profile.completion.update'), [
        'name' => $youth->name,
        'email' => $youth->email,
        'phone_number' => $youth->phone_number,
        'birthdate' => today()->subYears(20)->toDateString(),
        'barangay_id' => $barangay->id,
    ])->assertRedirect(route('dashboard', absolute: false));

    expect($youth->fresh()->birthdate->toDateString())
        ->toBe(today()->subYears(20)->toDateString())
        ->and($youth->fresh()->barangay_id)->toBe($barangay->id)
        ->and($youth->fresh()->hasCompleteProfile())->toBeTrue();
});

test('profile completion rejects out-of-range youth ages and inactive barangays', function () {
    $inactiveBarangay = Barangay::create([
        'name' => 'Inactive Completion Barangay',
        'code' => 'BRGY-INACTIVE-COMPLETE',
        'district_zone' => 'Zone 1',
        'is_active' => false,
    ]);
    $youth = User::factory()->create([
        'role' => 'youth',
        'birthdate' => null,
        'barangay_id' => null,
    ]);

    $this->actingAs($youth)
        ->patch(route('profile.completion.update'), [
            'name' => $youth->name,
            'email' => $youth->email,
            'phone_number' => $youth->phone_number,
            'birthdate' => today()->subYears(14)->toDateString(),
            'barangay_id' => $inactiveBarangay->id,
        ])
        ->assertSessionHasErrors(['birthdate', 'barangay_id']);

    expect($youth->fresh()->birthdate)->toBeNull()
        ->and($youth->fresh()->barangay_id)->toBeNull();
});
