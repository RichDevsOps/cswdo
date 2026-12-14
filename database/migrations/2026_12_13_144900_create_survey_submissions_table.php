<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('survey_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('submitted_at');
            $table->unsignedTinyInteger('age_at_submission');
            $table->string('age_bracket', 20);
            $table->json('answers');
            $table->json('deprivation_flags');
            $table->json('indicator_weights');
            $table->decimal('weighted_score', 6, 4);
            $table->boolean('is_mpi_poor');
            $table->string('vulnerability_tier', 30);
            $table->json('recommended_interventions');
            $table->string('assistance_status', 40)->default('Pending CSWDO Review');
            $table->foreignId('assigned_program_id')->nullable()->constrained('welfare_programs')->nullOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['vulnerability_tier', 'age_bracket']);
            $table->index(['user_id', 'submitted_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('survey_submissions');
    }
};
