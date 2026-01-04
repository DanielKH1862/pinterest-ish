<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PostController extends Controller
{
    /**
     * Display a paginated listing of posts.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 12);
        
        $posts = Post::with(['tags', 'user:id,name'])
            ->latest()
            ->paginate($perPage);
        
        return response()->json([
            'data' => $posts->items(),
            'meta' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'per_page' => $posts->perPage(),
                'total' => $posts->total(),
                'has_more' => $posts->hasMorePages(),
            ]
        ]);
    }

    /**
     * Display the specified post.
     */
    public function show($id)
    {
        $post = Post::with(['tags', 'user:id,name'])->find($id);
        
        if (!$post) {
            return response()->json(['error' => 'Post not found'], 404);
        }
        
        return response()->json($post);
    }

    /**
     * Store a newly created post.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:10240',
            'tags' => 'nullable|string',
        ]);

        $imagePath = null;

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            
            // Ensure the directory exists
            $storagePath = storage_path('app/public/pinterest-ish');
            if (!file_exists($storagePath)) {
                mkdir($storagePath, 0755, true);
            }
            
            // Try to convert to WebP if GD is available
            if (function_exists('imagecreatefromjpeg') && function_exists('imagewebp')) {
                $imageResource = $this->createImageFromFile($image);
                
                if ($imageResource) {
                    $filename = Str::uuid() . '.webp';
                    $fullPath = $storagePath . '/' . $filename;
                    imagewebp($imageResource, $fullPath, 85);
                    imagedestroy($imageResource);
                    $imagePath = 'pinterest-ish/' . $filename;
                }
            }
            
            // Fallback: store original file if WebP conversion failed or GD not available
            if (!$imagePath) {
                $extension = $image->getClientOriginalExtension();
                $filename = Str::uuid() . '.' . $extension;
                $image->move($storagePath, $filename);
                $imagePath = 'pinterest-ish/' . $filename;
            }
        }

        if (!$imagePath) {
            return response()->json(['error' => 'Failed to upload image'], 500);
        }

        // Create the post
        $post = Post::create([
            'title' => $request->title,
            'description' => $request->description,
            'image_path' => $imagePath,
            'user_id' => null, // No authentication required
        ]);

        // Handle tags
        if ($request->tags) {
            $tagNames = array_map('trim', explode(',', $request->tags));
            $tagIds = [];
            
            foreach ($tagNames as $tagName) {
                if (!empty($tagName)) {
                    $tag = Tag::firstOrCreate(
                        ['slug' => Str::slug($tagName)],
                        ['name' => $tagName]
                    );
                    $tagIds[] = $tag->id;
                }
            }
            
            $post->tags()->sync($tagIds);
        }

        return response()->json($post->load('tags'), 201);
    }

    /**
     * Get related posts based on tags.
     */
    public function related($id)
    {
        $post = Post::with('tags')->find($id);
        
        if (!$post) {
            return response()->json(['error' => 'Post not found'], 404);
        }

        $tagIds = $post->tags->pluck('id');
        
        $relatedPosts = Post::with(['tags', 'user:id,name'])
            ->where('id', '!=', $id)
            ->whereHas('tags', function ($query) use ($tagIds) {
                $query->whereIn('tags.id', $tagIds);
            })
            ->limit(6)
            ->get();

        // If not enough related posts, fill with random posts
        if ($relatedPosts->count() < 6) {
            $excludeIds = $relatedPosts->pluck('id')->push($id)->toArray();
            $additionalPosts = Post::with(['tags', 'user:id,name'])
                ->whereNotIn('id', $excludeIds)
                ->inRandomOrder()
                ->limit(6 - $relatedPosts->count())
                ->get();
            
            $relatedPosts = $relatedPosts->concat($additionalPosts);
        }

        return response()->json($relatedPosts);
    }

    /**
     * Create image resource from uploaded file.
     */
    private function createImageFromFile($file)
    {
        $mimeType = $file->getMimeType();
        $path = $file->getPathname();
        
        try {
            switch ($mimeType) {
                case 'image/jpeg':
                    return imagecreatefromjpeg($path);
                case 'image/png':
                    $img = imagecreatefrompng($path);
                    if ($img) {
                        imagealphablending($img, true);
                        imagesavealpha($img, true);
                    }
                    return $img;
                case 'image/gif':
                    return imagecreatefromgif($path);
                case 'image/webp':
                    return imagecreatefromwebp($path);
                default:
                    return null;
            }
        } catch (\Exception $e) {
            return null;
        }
    }
}
