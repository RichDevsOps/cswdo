<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('households', function (Blueprint $table) {
            $table->id();
            $table->string('household_code')->unique();
            $table->foreignId('barangay_id')->constrained('barangays')->cascadeOnDelete();
            $table->string('purok_sitio');
            $table->string('street_address')->nullable();
            $table->string('head_first_name');
            $table->string('head_middle_name')->nullable();
            $table->string('head_last_name');
            $table->string('head_suffix')->nullable();
            $table->string('head_gender');
            $table->string('head_civil_status');
            $table->date('head_birthdate');
            $table->string('head_contact_number')->nullable();
            $table->string('head_occupation')->nullable();
            $table->string('head_employment_status');
            $table->decimal('monthly_income', 12, 2);
            $table->decimal('per_capita_income', 12, 2);
            $table->string('housing_material');
            $table->string('water_source');
            $table->string('sanitation_facility');
            $table->string('electricity_source');
            $table->boolean('is_4ps_beneficiary')->default(false);
            $table->boolean('is_indigenous_people')->default(false);
            $table->string('ip_tribe_name')->nullable();
            $table->boolean('has_pwd_member')->default(false);
            $table->boolean('has_senior_member')->default(false);
            $table->boolean('is_solo_parent')->default(false);
            $table->unsignedInteger('total_members')->default(1);
            $table->unsignedInteger('dependents_count')->default(0);
            $table->unsignedInteger('minors_15_17_count')->default(0);
            $table->unsignedInteger('young_adults_18_30_count')->default(0);
            $table->unsignedInteger('out_of_school_youth_count')->default(0);
            $table->decimal('vulnerability_score', 5, 4)->default(0.0000);
            $table->string('vulnerability_level')->default('Low Priority');
            $table->decimal('ml_confidence', 5, 4)->default(0.0000);
            $table->json('ml_indicators_breakdown')->nullable();
            $table->timestamp('triaged_at')->nullable();
            $table->string('assistance_status')->default('Not Enrolled');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('households');
    }
};
