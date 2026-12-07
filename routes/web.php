<?php

use App\Http\Controllers\Admin\BarangayController;
use App\Http\Controllers\Admin\MachineLearningController;
use App\Http\Controllers\Admin\PovertyThresholdController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WelfareProgramController;
use App\Http\Controllers\Barangay\AssistanceTrackingController;
use App\Http\Controllers\Barangay\HouseholdProfilingController;
use App\Http\Controllers\Cswdo\AnalyticsReportController;
use App\Http\Controllers\Cswdo\HouseholdConsolidationController;
use App\Http\Controllers\Cswdo\ProgramAssignmentController;
use App\Http\Controllers\Cswdo\RecommendationController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    /*
    |--------------------------------------------------------------------------
    | Super Admin Level (Objective 1)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:super_admin'])->prefix('admin')->name('admin.')->group(function () {
        // 1.1 User Accounts & Role Permissions CRUD
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
        Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        // 1.2 & 1.3 Barangay Master Lists
        Route::get('/barangays', [BarangayController::class, 'index'])->name('barangays.index');
        Route::post('/barangays', [BarangayController::class, 'store'])->name('barangays.store');
        Route::put('/barangays/{barangay}', [BarangayController::class, 'update'])->name('barangays.update');
        Route::delete('/barangays/{barangay}', [BarangayController::class, 'destroy'])->name('barangays.destroy');

        // 1.2 & 1.3 DSWD/PSA Poverty Threshold Parameters & System Reference Data
        Route::get('/thresholds', [PovertyThresholdController::class, 'index'])->name('thresholds.index');
        Route::put('/thresholds/{setting}', [PovertyThresholdController::class, 'update'])->name('thresholds.update');

        // 1.2 & 1.3 Welfare & Livelihood Program Categories
        Route::get('/programs', [WelfareProgramController::class, 'index'])->name('programs.index');
        Route::post('/programs', [WelfareProgramController::class, 'store'])->name('programs.store');
        Route::put('/programs/{program}', [WelfareProgramController::class, 'update'])->name('programs.update');
        Route::delete('/programs/{program}', [WelfareProgramController::class, 'destroy'])->name('programs.destroy');

        // 1.4 XGBoost Machine Learning Management Module
        Route::get('/ml', [MachineLearningController::class, 'index'])->name('ml.index');
        Route::post('/ml/train', [MachineLearningController::class, 'train'])->name('ml.train');
        Route::post('/ml/batch-classify', [MachineLearningController::class, 'batchClassify'])->name('ml.batch-classify');
    });

    /*
    |--------------------------------------------------------------------------
    | CSWDO Admin / Welfare Officer Level (Objective 2)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:super_admin,cswdo_admin,welfare_officer'])->prefix('cswdo')->name('cswdo.')->group(function () {
        // 2.1 & 2.2 Consolidated Household Profiles (City-wide filtering & sorting)
        Route::get('/households', [HouseholdConsolidationController::class, 'index'])->name('households.index');
        Route::get('/households/{household}', [HouseholdConsolidationController::class, 'show'])->name('households.show');
        Route::post('/households/{household}/reclassify', [HouseholdConsolidationController::class, 'reclassify'])->name('households.reclassify');

        // 2.3 Automated Program Recommendations by Age Group (ALS / TESDA / Livelihood)
        Route::get('/recommendations', [RecommendationController::class, 'index'])->name('recommendations.index');
        Route::post('/recommendations/assign', [RecommendationController::class, 'assign'])->name('recommendations.assign');

        // 2.4 Program Inclusions, Approvals & Updates
        Route::get('/programs', [ProgramAssignmentController::class, 'index'])->name('programs.index');
        Route::patch('/programs/{assignment}/status', [ProgramAssignmentController::class, 'updateStatus'])->name('programs.update-status');

        // 2.5 Summary Reports & Visual Analytics
        Route::get('/reports', [AnalyticsReportController::class, 'index'])->name('reports.index');
    });

    /*
    |--------------------------------------------------------------------------
    | Barangay Captain / Staff Level (Objective 3)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:barangay_captain,barangay_staff,super_admin,cswdo_admin'])->prefix('barangay')->name('barangay.')->group(function () {
        // 3.2 CRUD Household and Youth Profiling Data (Jurisdiction-scoped)
        Route::get('/profiling', [HouseholdProfilingController::class, 'index'])->name('profiling.index');
        Route::get('/profiling/create', [HouseholdProfilingController::class, 'create'])->name('profiling.create');
        Route::post('/profiling', [HouseholdProfilingController::class, 'store'])->name('profiling.store');
        Route::get('/profiling/{household}/edit', [HouseholdProfilingController::class, 'edit'])->name('profiling.edit');
        Route::put('/profiling/{household}', [HouseholdProfilingController::class, 'update'])->name('profiling.update');
        Route::delete('/profiling/{household}', [HouseholdProfilingController::class, 'destroy'])->name('profiling.destroy');

        // 3.3 Track CSWDO Assistance Status of Profiled Constituents
        Route::get('/tracking', [AssistanceTrackingController::class, 'index'])->name('tracking.index');
    });
});

require __DIR__.'/settings.php';
