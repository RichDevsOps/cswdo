<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Household extends Model
{
    use HasFactory;

    protected $fillable = [
        'household_code',
        'barangay_id',
        'purok_sitio',
        'street_address',
        'head_first_name',
        'head_middle_name',
        'head_last_name',
        'head_suffix',
        'head_gender',
        'head_civil_status',
        'head_birthdate',
        'head_contact_number',
        'head_occupation',
        'head_employment_status',
        'monthly_income',
        'per_capita_income',
        'housing_material',
        'water_source',
        'sanitation_facility',
        'electricity_source',
        'is_4ps_beneficiary',
        'is_indigenous_people',
        'ip_tribe_name',
        'has_pwd_member',
        'has_senior_member',
        'is_solo_parent',
        'total_members',
        'dependents_count',
        'minors_15_17_count',
        'young_adults_18_30_count',
        'out_of_school_youth_count',
        'vulnerability_score',
        'vulnerability_level',
        'ml_confidence',
        'ml_indicators_breakdown',
        'triaged_at',
        'assistance_status',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'head_birthdate' => 'date',
            'monthly_income' => 'float',
            'per_capita_income' => 'float',
            'vulnerability_score' => 'float',
            'ml_confidence' => 'float',
            'ml_indicators_breakdown' => 'array',
            'is_4ps_beneficiary' => 'boolean',
            'is_indigenous_people' => 'boolean',
            'has_pwd_member' => 'boolean',
            'has_senior_member' => 'boolean',
            'is_solo_parent' => 'boolean',
            'total_members' => 'integer',
            'dependents_count' => 'integer',
            'minors_15_17_count' => 'integer',
            'young_adults_18_30_count' => 'integer',
            'out_of_school_youth_count' => 'integer',
            'triaged_at' => 'datetime',
        ];
    }

    public function barangay(): BelongsTo
    {
        return $this->belongsTo(Barangay::class);
    }

    public function members(): HasMany
    {
        return $this->hasMany(HouseholdMember::class);
    }

    public function youthMembers(): HasMany
    {
        return $this->hasMany(HouseholdMember::class)->where('is_youth', true);
    }

    public function programAssignments(): HasMany
    {
        return $this->hasMany(ProgramAssignment::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function getHeadFullNameAttribute(): string
    {
        return trim("{$this->head_first_name} {$this->head_middle_name} {$this->head_last_name} {$this->head_suffix}");
    }

    /**
     * Scope query based on user's barangay jurisdiction
     */
    public function scopeForUser(Builder $query, User $user): Builder
    {
        if ($user->hasFullJurisdiction()) {
            return $query;
        }

        return $query->where('barangay_id', $user->barangay_id);
    }
}
