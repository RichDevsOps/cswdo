<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('household_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained('households')->cascadeOnDelete();
            $table->string('first_name');
            $table->string('middle_name')->nullable();
            $table->string('last_name');
            $table->string('relationship_to_head');
            $table->string('gender');
            $table->date('birthdate');
            $table->unsignedInteger('age');
            $table->string('civil_status')->nullable();
            $table->string('school_attendance');
            $table->string('highest_educational_attainment');
            $table->string('employment_status');
            $table->boolean('is_pwd')->default(false);
            $table->boolean('is_solo_parent')->default(false);
            $table->boolean('is_youth')->default(false);
            $table->string('youth_bracket')->nullable();
            $table->boolean('als_recommended')->default(false);
            $table->boolean('tesda_recommended')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('household_members');
    }
};
