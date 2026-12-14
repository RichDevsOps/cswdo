<?php

use App\Http\Controllers\Admin\BarangayController;
use App\Http\Controllers\Admin\PovertyThresholdController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WelfareProgramController;
use App\Http\Controllers\Auth\ProfileCompletionController;
use App\Http\Controllers\Barangay\YouthMonitoringController;
use App\Http\Controllers\Cswdo\AnalyticsReportController;
use App\Http\Controllers\Cswdo\YouthProfileController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Youth\SurveyController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('/complete-profile', [ProfileCompletionController::class, 'edit'])->name('profile.completion.edit');
    Route::patch('/complete-profile', [ProfileCompletionController::class, 'update'])->name('profile.completion.update');
});

Route::middleware(['auth', 'active', 'profile.complete'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::middleware('role:youth')->prefix('youth')->name('youth.')->group(function () {
        Route::get('/survey', [SurveyController::class, 'create'])->name('survey.create');
        Route::post('/survey', [SurveyController::class, 'store'])->name('survey.store');
    });

    /*
    |--------------------------------------------------------------------------
    | Super Admin Level (Objective 1)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:super_admin'])->prefix('admin')->name('admin.')->group(function () {
        // 1.1 User Accounts & Role Permissions CRUD
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::get('/users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
        Route::patch('/users/{user}/restore', [UserController::class, 'restore'])->withTrashed()->name('users.restore');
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

    });

    /*
    |--------------------------------------------------------------------------
    | CSWDO Admin / Welfare Officer Level (Objective 2)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:cswdo_admin,welfare_officer'])->prefix('cswdo')->name('cswdo.')->group(function () {
        Route::get('/youth', [YouthProfileController::class, 'index'])->name('youth.index');
        Route::patch('/youth/{submission}', [YouthProfileController::class, 'update'])->name('youth.update');
        Route::get('/youth/{submission}/referral', [YouthProfileController::class, 'referral'])->name('youth.referral');

        // 2.5 Summary Reports & Visual Analytics
        Route::get('/reports', [AnalyticsReportController::class, 'index'])->name('reports.index');
    });

    /*
    |--------------------------------------------------------------------------
    | Barangay Captain / Staff Level (Objective 3)
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:barangay_captain,barangay_staff'])->prefix('barangay')->name('barangay.')->group(function () {
        Route::get('/residents', [YouthMonitoringController::class, 'residents'])->name('residents.index');
        Route::get('/youth', [YouthMonitoringController::class, 'index'])->name('youth.index');
    });
});

require __DIR__.'/settings.php';
