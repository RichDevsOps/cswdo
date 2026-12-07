<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('barangay_staff')->after('email');
            $table->foreignId('barangay_id')->nullable()->constrained('barangays')->nullOnDelete()->after('role');
            $table->string('position_title')->nullable()->after('barangay_id');
            $table->string('phone_number')->nullable()->after('position_title');
            $table->boolean('is_active')->default(true)->after('phone_number');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['barangay_id']);
            $table->dropColumn(['role', 'barangay_id', 'position_title', 'phone_number', 'is_active']);
        });
    }
};
