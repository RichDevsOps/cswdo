<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string $role
 * @property int|null $barangay_id
 * @property string|null $position_title
 * @property string|null $phone_number
 * @property Carbon|null $birthdate
 * @property bool $is_active
 * @property Carbon|null $email_verified_at
 * @property Carbon|null $deleted_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'barangay_id',
    'position_title',
    'phone_number',
    'birthdate',
    'is_active',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, SoftDeletes, TwoFactorAuthenticatable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'barangay_id',
        'position_title',
        'phone_number',
        'birthdate',
        'is_active',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'birthdate' => 'date',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_active' => 'boolean',
            'barangay_id' => 'integer',
        ];
    }

    public function barangay(): BelongsTo
    {
        return $this->belongsTo(Barangay::class);
    }

    public function createdHouseholds(): HasMany
    {
        return $this->hasMany(Household::class, 'created_by');
    }

    public function surveySubmissions(): HasMany
    {
        return $this->hasMany(SurveySubmission::class);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isCswdoAdmin(): bool
    {
        return $this->role === 'cswdo_admin';
    }

    public function isWelfareOfficer(): bool
    {
        return $this->role === 'welfare_officer';
    }

    public function isBarangayCaptain(): bool
    {
        return $this->role === 'barangay_captain';
    }

    public function isBarangayStaff(): bool
    {
        return $this->role === 'barangay_staff';
    }

    public function hasFullJurisdiction(): bool
    {
        return in_array($this->role, ['super_admin', 'cswdo_admin', 'welfare_officer'], true);
    }

    public function hasCompleteProfile(): bool
    {
        if (blank($this->name) || blank($this->email) || blank($this->phone_number)) {
            return false;
        }

        if (in_array($this->role, ['youth', 'barangay_captain', 'barangay_staff'], true)
            && $this->barangay?->is_active !== true) {
            return false;
        }

        if ($this->role === 'youth') {
            $age = $this->birthdate?->age;

            return $age !== null && $age >= 15 && $age <= 30;
        }

        return true;
    }
}
