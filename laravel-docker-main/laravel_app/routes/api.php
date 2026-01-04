<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\User;
use App\Http\Controllers\PostController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group.
|
*/

// Health check endpoint
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'Laravel API is running',
        'timestamp' => now()->toISOString(),
    ]);
});

// Users API endpoints - now fetching from database
Route::get('/users', function () {
    // Fetch all users from database (only id, name, email for security)
    $users = User::select('id', 'name', 'email')->get();
    return response()->json($users);
});

Route::get('/users/{id}', function ($id) {
    $user = User::select('id', 'name', 'email')->find($id);
    
    if ($user) {
        return response()->json($user);
    }
    
    return response()->json(['error' => 'User not found'], 404);
});

// Authenticated user endpoint (requires auth)
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Pinterest-ish Posts API endpoints
Route::get('/posts', [PostController::class, 'index']);
Route::get('/posts/{id}', [PostController::class, 'show']);
Route::post('/posts', [PostController::class, 'store']);
Route::get('/posts/{id}/related', [PostController::class, 'related']);

// Handle OPTIONS preflight for POST requests
Route::options('/posts', function () {
    return response('', 200);
});


