<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfileCompletionController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $needsYouthDetails = $user->role === 'youth';
        $needsBarangay = in_array($user->role, ['youth', 'barangay_captain', 'barangay_staff'], true);

        return Inertia::render('auth/complete-profile', [
            'profile' => $user->only(['name', 'email', 'phone_number', 'birthdate', 'barangay_id']),
            'needsYouthDetails' => $needsYouthDetails,
            'needsBarangay' => $needsBarangay,
            'barangays' => $needsBarangay
                ? Barangay::query()
                    ->where('is_active', true)
                    ->orderBy('name')
                    ->get(['id', 'name'])
                : [],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();
        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone_number' => ['required', 'string', 'max:50'],
        ];

        if ($user->role === 'youth') {
            $rules['birthdate'] = [
                'required',
                'date',
                'before_or_equal:'.today()->subYears(15)->toDateString(),
                'after:'.today()->subYears(31)->toDateString(),
            ];
        }

        if (in_array($user->role, ['youth', 'barangay_captain', 'barangay_staff'], true)) {
            $rules['barangay_id'] = [
                'required',
                'integer',
                Rule::exists(Barangay::class, 'id')->where('is_active', true),
            ];
        }

        $user->fill($request->validate($rules))->save();

        return to_route('dashboard')->with('success', 'Your personal information is complete.');
    }
}
