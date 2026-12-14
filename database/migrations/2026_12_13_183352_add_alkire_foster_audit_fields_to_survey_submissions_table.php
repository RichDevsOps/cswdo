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
        Schema::table('survey_submissions', function (Blueprint $table) {
            $table->json('indicator_cutoffs')->nullable();
            $table->json('weighted_contributions')->nullable();
            $table->json('censored_deprivation_flags')->nullable();
            $table->decimal('censored_score', 8, 6)->nullable();
            $table->json('decision_cutoffs')->nullable();
            $table->decimal('weighted_score', 8, 6)->change();
        });

        Schema::table('poverty_threshold_settings', function (Blueprint $table) {
            $table->decimal('value', 12, 6)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('survey_submissions', function (Blueprint $table) {
            $table->dropColumn([
                'indicator_cutoffs',
                'weighted_contributions',
                'censored_deprivation_flags',
                'censored_score',
                'decision_cutoffs',
            ]);
        });

        // Keep the expanded decimal precision to avoid truncating stored settings or scores.
    }
};
