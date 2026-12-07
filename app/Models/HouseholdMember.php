<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HouseholdMember extends Model
{
    use HasFactory;

    protected $fillable = [
        'household_id',
        'first_name',
        'middle_name',
        'last_name',
        'relationship_to_head',
        'gender',
        'birthdate',
        'age',
        'civil_status',
        'school_attendance',
        'highest_educational_attainment',
        'employment_status',
        'is_pwd',
        'is_solo_parent',
        'is_youth',
        'youth_bracket',
        'als_recommended',
        'tesda_recommended',
    ];

    protected function casts(): array
    {
        return [
            'birthdate' => 'date',
            'age' => 'integer',
            'is_pwd' => 'boolean',
            'is_solo_parent' => 'boolean',
            'is_youth' => 'boolean',
            'als_recommended' => 'boolean',
            'tesda_recommended' => 'boolean',
        ];
    }

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function programAssignments(): HasMany
    {
        return $this->hasMany(ProgramAssignment::class, 'household_member_id');
    }

    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->middle_name} {$this->last_name}");
    }
}
