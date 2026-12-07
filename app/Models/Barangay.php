<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Barangay extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'district_zone',
        'captain_name',
        'contact_number',
        'estimated_population',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'estimated_population' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function households(): HasMany
    {
        return $this->hasMany(Household::class);
    }
}
