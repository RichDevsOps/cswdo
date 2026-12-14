<?php

namespace App\Http\Requests\Settings;

use App\Concerns\ProfileValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ProfileUpdateRequest extends FormRequest
{
    use ProfileValidationRules;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $isYouth = $this->user()?->role === 'youth';

        return [
            ...$this->profileRules($this->user()->id),
            'position_title' => ['nullable', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:50'],
            'birthdate' => [
                'nullable',
                'date',
                ...($isYouth
                    ? [
                        'before_or_equal:'.today()->subYears(15)->toDateString(),
                        'after:'.today()->subYears(31)->toDateString(),
                    ]
                    : []),
            ],
            'barangay_id' => ['nullable', 'integer', 'exists:barangays,id'],
        ];
    }
}
