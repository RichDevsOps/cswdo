<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ml_model_runs', function (Blueprint $table) {
            $table->id();
            $table->string('model_version');
            $table->string('algorithm');
            $table->json('hyperparameters')->nullable();
            $table->json('feature_importance')->nullable();
            $table->decimal('accuracy', 6, 4);
            $table->decimal('precision_macro', 6, 4);
            $table->decimal('recall_macro', 6, 4);
            $table->decimal('f1_macro', 6, 4);
            $table->json('confusion_matrix')->nullable();
            $table->unsignedInteger('training_samples_count');
            $table->unsignedInteger('test_samples_count');
            $table->text('notes')->nullable();
            $table->foreignId('trained_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ml_model_runs');
    }
};
