<?php

use App\Http\Controllers\Api\DataImportController;
use App\Http\Controllers\Api\AdminGisController;
use App\Http\Controllers\Api\MapConfigController;
use App\Http\Controllers\Api\MapFeatureController;
use App\Http\Controllers\Api\MapStatisticsController;
use App\Http\Controllers\Api\RegionController;
use Illuminate\Support\Facades\Route;

Route::get('/imports', [DataImportController::class, 'index'])->name('imports.index');
Route::post('/imports', [DataImportController::class, 'store'])->name('imports.store');
Route::get('/imports/{import}', [DataImportController::class, 'show'])->name('imports.show');
Route::get('/imports/{import}/files/{index}', [DataImportController::class, 'file'])->name('imports.file');
Route::post('/imports/{import}/approve', [DataImportController::class, 'approve'])->name('imports.approve');
Route::post('/imports/{import}/reject', [DataImportController::class, 'reject'])->name('imports.reject');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/features', [AdminGisController::class, 'features'])->name('features');
    Route::get('/layers', [AdminGisController::class, 'layers'])->name('layers');
    Route::patch('/layers/{mapLayer}', [AdminGisController::class, 'updateLayer'])->name('layers.update');
    Route::get('/activity', [AdminGisController::class, 'activity'])->name('activity');
});

Route::prefix('map')->name('map.')->group(function () {
    Route::get('/config', MapConfigController::class)->name('config');
    Route::get('/features', [MapFeatureController::class, 'index'])->name('features.index');
    Route::get('/features/{mapFeature}', [MapFeatureController::class, 'show'])->name('features.show');
    Route::get('/statistics', MapStatisticsController::class)->name('statistics');
});

Route::get('/regions', RegionController::class)->name('regions.index');
