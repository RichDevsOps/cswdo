<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PovertyThresholdSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'label',
        'value',
        'unit',
        'category',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'float',
        ];
    }

    public static function getValue(string $key, float $default = 0.0): float
    {
        $setting = static::query()->where('key', $key)->first();

        return $setting ? (float) $setting->value : $default;
    }
}
