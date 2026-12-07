<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProgramAssignment extends Model
{
    use HasFactory;

    protected $fillable = [
        'household_id',
        'household_member_id',
        'welfare_program_id',
        'status',
        'grant_amount',
        'batch_reference',
        'approval_notes',
        'approved_by',
        'assigned_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'grant_amount' => 'float',
            'assigned_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(HouseholdMember::class, 'household_member_id');
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(WelfareProgram::class, 'welfare_program_id');
    }

    public function approvedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
