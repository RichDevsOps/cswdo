<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Barangay;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $validated = Validator::make($input, [
            ...$this->profileRules(),
            'birthdate' => [
                'required',
                'date',
                'before_or_equal:'.today()->subYears(15)->toDateString(),
                'after:'.today()->subYears(31)->toDateString(),
            ],
            'barangay_id' => [
                'required',
                'integer',
                Rule::exists(Barangay::class, 'id')->where('is_active', true),
            ],
            'phone_number' => ['required', 'string', 'max:50'],
            'password' => $this->passwordRules(),
        ])->validate();

        return User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'birthdate' => $validated['birthdate'],
            'barangay_id' => $validated['barangay_id'],
            'phone_number' => $validated['phone_number'],
            'role' => 'youth',
            'is_active' => true,
        ]);
    }
}
