<?php

use App\Models\Barangay;
use App\Models\User;

test('super admins can create, edit, soft-delete, and restore user accounts', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $barangay = Barangay::create([
        'name' => 'Test Barangay',
        'code' => 'BRGY-CRUD',
        'district_zone' => 'Zone 1',
        'estimated_population' => 1000,
    ]);

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Barangay Staff',
            'email' => 'staff@example.com',
            'password' => 'password123',
            'role' => 'barangay_staff',
            'barangay_id' => $barangay->id,
            'is_active' => false,
        ])
        ->assertRedirect();

    $user = User::where('email', 'staff@example.com')->firstOrFail();

    expect($user->is_active)->toBeFalse()
        ->and($user->barangay_id)->toBe($barangay->id);

    $this->put(route('admin.users.update', $user), [
        'name' => 'Updated Staff',
        'email' => 'staff@example.com',
        'role' => 'barangay_staff',
        'barangay_id' => $barangay->id,
        'position_title' => 'Profiling Officer',
        'phone_number' => '09170000000',
    ])->assertRedirect();

    $user->refresh();

    expect($user->name)->toBe('Updated Staff')
        ->and($user->position_title)->toBe('Profiling Officer')
        ->and($user->is_active)->toBeFalse();

    $this->patch(route('admin.users.toggle-status', $user))->assertRedirect();
    expect($user->refresh()->is_active)->toBeTrue();

    $this->delete(route('admin.users.destroy', $user))->assertRedirect();
    expect(User::withTrashed()->findOrFail($user->id)->trashed())->toBeTrue();

    $this->patch(route('admin.users.restore', $user->id))->assertRedirect();
    expect(User::findOrFail($user->id)->trashed())->toBeFalse();
});

test('non-super-admin users cannot manage user accounts', function () {
    $user = User::factory()->create(['role' => 'cswdo_admin']);

    $this->actingAs($user)
        ->get(route('admin.users.index'))
        ->assertForbidden();
});
