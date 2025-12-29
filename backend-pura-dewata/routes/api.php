<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\PuraController;
use App\Http\Controllers\Api\MasterController;
use App\Http\Controllers\Api\ArtikelController;
use App\Http\Controllers\Api\KalenderController;

// Public Routes
Route::get('/kabupaten', [MasterController::class, 'getKabupaten']);
Route::get('/kategori-pura', [MasterController::class, 'getKategoriPura']);
Route::get('/kategori-artikel', [MasterController::class, 'getKategoriArtikel']);
Route::get('/dropdown-data', [MasterController::class, 'getDropdownData']);

// Pura Routes - Public
Route::get('/pura', [PuraController::class, 'index']);
Route::get('/pura/{identifier}', [PuraController::class, 'show']);

// Artikel Routes - Public
Route::get('/artikel/all', [ArtikelController::class, 'all']);
Route::get('/artikel', [ArtikelController::class, 'index']);
Route::get('/artikel/{slug}', [ArtikelController::class, 'show']);

// Kalender Routes - Public
Route::get('/kalender', [KalenderController::class, 'index']);
Route::get('/kalender/events-by-date', [KalenderController::class, 'getEventsByDate']);
Route::post('/kalender/pengajuan', [KalenderController::class, 'store']);

// Admin Routes with Basic Auth
Route::middleware('auth.basic')->group(function () {
    // Pura Admin
    Route::post('/pura', [PuraController::class, 'store']);
    Route::put('/pura/{id}', [PuraController::class, 'update']); 
    Route::delete('/pura/{id}', [PuraController::class, 'destroy']);
    
    // Artikel Admin
    Route::get('/artikel/admin/list', [ArtikelController::class, 'adminIndex']);
    Route::post('/artikel', [ArtikelController::class, 'store']);
    Route::put('/artikel/{id}', [ArtikelController::class, 'update']);
    Route::delete('/artikel/{id}', [ArtikelController::class, 'destroy']);
    Route::patch('/artikel/{id}/publish', [ArtikelController::class, 'publish']);
    Route::patch('/artikel/{id}/draft', [ArtikelController::class, 'draft']);

    // Kalender Admin
    Route::get('/kalender/pengajuan-pending', [KalenderController::class, 'getPengajuanPending']);
    Route::post('/kalender/admin/create', [KalenderController::class, 'storeAdmin']);
    Route::put('/kalender/pengajuan/{id}/status', [KalenderController::class, 'updateStatus']);
    Route::get('/kalender/riwayat-validasi', [KalenderController::class, 'getRiwayatValidasi']);
    Route::delete('/kalender/pengajuan/{id}', [KalenderController::class, 'destroy']);
});