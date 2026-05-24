<?php

use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return Inertia::render('MapDashboard');
})->name('dashboard');

Route::get('/catalog', function () {
    return Inertia::render('Catalog');
})->name('catalog');

Route::get('/admin', function () {
    return Inertia::render('AdminDashboard');
})->name('admin.dashboard');
