<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SurveySubmission extends Model
{
    protected $fillable = [
        'user_id',
        'submitted_at',
        'age_at_submission',
        'age_bracket',
        'answers',
        'deprivation_flags',
        'indicator_weights',
        'indicator_cutoffs',
        'weighted_contributions',
        'censored_deprivation_flags',
        'weighted_score',
        'censored_score',
        'decision_cutoffs',
        'is_mpi_poor',
        'vulnerability_tier',
        'recommended_interventions',
        'assistance_status',
        'assigned_program_id',
        'reviewed_by',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'submitted_at' => 'date',
            'answers' => 'array',
            'deprivation_flags' => 'array',
            'indicator_weights' => 'array',
            'indicator_cutoffs' => 'array',
            'weighted_contributions' => 'array',
            'censored_deprivation_flags' => 'array',
            'weighted_score' => 'float',
            'censored_score' => 'float',
            'decision_cutoffs' => 'array',
            'is_mpi_poor' => 'boolean',
            'recommended_interventions' => 'array',
            'reviewed_at' => 'datetime',
        ];
    }

    public function respondent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function assignedProgram(): BelongsTo
    {
        return $this->belongsTo(WelfareProgram::class, 'assigned_program_id');
    }
}
