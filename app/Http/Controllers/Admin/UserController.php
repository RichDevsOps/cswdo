<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barangay;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $query = User::with('barangay')
            ->when($request->boolean('include_deleted'), fn ($query) => $query->withTrashed())
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('position_title', 'like', "%{$search}%");
            });
        }

        if ($role = $request->input('role')) {
            $query->where('role', $role);
        }

        if ($barangayId = $request->input('barangay_id')) {
            $query->where('barangay_id', $barangayId);
        }

        if ($request->has('is_active') && $request->input('is_active') !== '') {
            $query->where('is_active', filter_var($request->input('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        $users = $query->paginate(15)->withQueryString();
        $barangays = Barangay::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'barangays' => $barangays,
            'filters' => $request->only(['search', 'role', 'barangay_id', 'is_active', 'include_deleted']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/create', [
            'barangays' => Barangay::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'string', Rule::in(['super_admin', 'cswdo_admin', 'welfare_officer', 'barangay_captain', 'barangay_staff', 'youth'])],
            'barangay_id' => [
                Rule::requiredIf(fn () => in_array($request->input('role'), ['barangay_captain', 'barangay_staff', 'youth'], true)),
                'nullable',
                'exists:barangays,id',
            ],
            'position_title' => ['nullable', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:50'],
            'is_active' => ['boolean'],
        ]);

        $validated['password'] = Hash::make($validated['password']);
        $validated['is_active'] = $request->boolean('is_active', true);

        User::create($validated);

        return redirect()->route('admin.users.index')->with('success', 'User account created successfully.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', 'string', Rule::in(['super_admin', 'cswdo_admin', 'welfare_officer', 'barangay_captain', 'barangay_staff', 'youth'])],
            'barangay_id' => [
                Rule::requiredIf(fn () => in_array($request->input('role'), ['barangay_captain', 'barangay_staff', 'youth'], true)),
                'nullable',
                'exists:barangays,id',
            ],
            'position_title' => ['nullable', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (! empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        if ($request->has('is_active')) {
            $validated['is_active'] = $request->boolean('is_active');
        }

        $user->update($validated);

        return redirect()->back()->with('success', 'User account updated successfully.');
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        $user->update([
            'is_active' => ! $user->is_active,
        ]);

        $status = $user->is_active ? 'activated' : 'deactivated';

        return redirect()->back()->with('success', "Account {$status} successfully.");
    }

    public function restore(User $user): RedirectResponse
    {
        abort_unless($user->trashed(), 404);

        $user->restore();

        return redirect()->back()->with('success', 'User account restored successfully.');
    }

    public function destroy(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return redirect()->back()->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()->back()->with('success', 'User account moved to deleted accounts.');
    }
}
