<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MlModelRun extends Model
{
    use HasFactory;

    protected $fillable = [
        'model_version',
        'algorithm',
        'hyperparameters',
        'feature_importance',
        'accuracy',
        'precision_macro',
        'recall_macro',
        'f1_macro',
        'confusion_matrix',
        'training_samples_count',
        'test_samples_count',
        'notes',
        'trained_by',
    ];

    protected function casts(): array
    {
        return [
            'hyperparameters' => 'array',
            'feature_importance' => 'array',
            'confusion_matrix' => 'array',
            'accuracy' => 'float',
            'precision_macro' => 'float',
            'recall_macro' => 'float',
            'f1_macro' => 'float',
            'training_samples_count' => 'integer',
            'test_samples_count' => 'integer',
        ];
    }

    public function trainedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trained_by');
    }
}
