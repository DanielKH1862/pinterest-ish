<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Response;

Route::get('/', function () {
    return view('welcome');
});

// Serve storage files (workaround for PHP dev server symlink issue on Windows)
Route::get('/storage/{path}', function ($path) {
    $storagePath = storage_path('app/public/' . $path);
    
    if (!file_exists($storagePath)) {
        abort(404);
    }
    
    $mimeType = mime_content_type($storagePath);
    $content = file_get_contents($storagePath);
    
    return Response::make($content, 200, [
        'Content-Type' => $mimeType,
        'Access-Control-Allow-Origin' => '*',
    ]);
})->where('path', '.*');

