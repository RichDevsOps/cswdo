<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('program_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained('households')->cascadeOnDelete();
            $table->foreignId('household_member_id')->nullable()->constrained('household_members')->nullOnDelete();
            $table->foreignId('welfare_program_id')->constrained('welfare_programs')->cascadeOnDelete();
            $table->enum('status', [
                'Pending Review',
                'Approved',
                'Disbursed',
                'Completed',
                'Cancelled',
            ])->default('Pending Review');
            $table->decimal('grant_amount', 12, 2)->default(0);
            $table->string('batch_reference')->nullable();
            $table->text('approval_notes')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('assigned_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('program_assignments');
    }
};
