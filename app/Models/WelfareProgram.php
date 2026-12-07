<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WelfareProgram extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'category',
        'target_age_group',
        'description',
        'funding_source',
        'standard_grant_amount',
        'slots_available',
        'slots_enrolled',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'standard_grant_amount' => 'float',
            'slots_available' => 'integer',
            'slots_enrolled' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(ProgramAssignment::class);
    }
}
