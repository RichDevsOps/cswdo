<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('welfare_programs', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->unique();
            $table->enum('category', [
                'educational_subsidy',
                'skills_training',
                'livelihood',
                'welfare_relief',
                'shelter_assistance',
            ]);
            $table->enum('target_age_group', [
                'minors_15_17',
                'youth_18_30',
                'all_ages',
                'families',
                'seniors',
            ]);
            $table->text('description')->nullable();
            $table->string('funding_source')->nullable();
            $table->decimal('standard_grant_amount', 12, 2)->default(0);
            $table->unsignedInteger('slots_available')->default(100);
            $table->unsignedInteger('slots_enrolled')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('welfare_programs');
    }
};
