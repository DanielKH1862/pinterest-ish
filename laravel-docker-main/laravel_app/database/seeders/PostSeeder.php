<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\Tag;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PostSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create tags first
        $tagData = [
            ['name' => 'Art', 'slug' => 'art'],
            ['name' => 'Anime', 'slug' => 'anime'],
            ['name' => 'Character Design', 'slug' => 'character-design'],
            ['name' => 'Illustration', 'slug' => 'illustration'],
            ['name' => 'Fashion', 'slug' => 'fashion'],
            ['name' => 'Concept Art', 'slug' => 'concept-art'],
            ['name' => 'Digital Art', 'slug' => 'digital-art'],
            ['name' => 'Portrait', 'slug' => 'portrait'],
        ];

        foreach ($tagData as $tag) {
            Tag::firstOrCreate(['slug' => $tag['slug']], $tag);
        }

        // Ensure storage directory exists
        $storagePath = storage_path('app/public/pinterest-ish');
        if (!file_exists($storagePath)) {
            mkdir($storagePath, 0755, true);
        }

        // Sample posts data
        $posts = [
            [
                'title' => 'Elegant Character Design',
                'description' => 'A beautifully designed character with flowing details and vibrant colors.',
                'tags' => ['anime', 'character-design', 'illustration'],
            ],
            [
                'title' => 'Street Fashion Inspiration',
                'description' => 'Modern street style with a unique aesthetic touch.',
                'tags' => ['fashion', 'art'],
            ],
            [
                'title' => 'Fantasy Portrait',
                'description' => 'Ethereal portrait with magical elements and soft lighting.',
                'tags' => ['portrait', 'digital-art', 'concept-art'],
            ],
            [
                'title' => 'Cyber Style Outfit',
                'description' => 'Futuristic fashion concept with cyberpunk vibes.',
                'tags' => ['fashion', 'concept-art'],
            ],
            [
                'title' => 'Pastel Dream',
                'description' => 'Soft pastel color palette in a dreamy illustration.',
                'tags' => ['illustration', 'anime', 'art'],
            ],
            [
                'title' => 'Dynamic Action Pose',
                'description' => 'Character in motion with dramatic lighting.',
                'tags' => ['anime', 'character-design'],
            ],
            [
                'title' => 'Gothic Elegance',
                'description' => 'Dark and elegant aesthetic with Victorian influences.',
                'tags' => ['fashion', 'portrait', 'art'],
            ],
            [
                'title' => 'Colorful Expression',
                'description' => 'Bold colors and expressive art style.',
                'tags' => ['digital-art', 'illustration'],
            ],
        ];

        foreach ($posts as $index => $postData) {
            // Create a simple placeholder SVG image
            $filename = Str::uuid() . '.svg';
            $colors = ['#228B22', '#98FB98', '#006400', '#C8E6C9', '#2E8B57', '#3CB371'];
            $color = $colors[$index % count($colors)];
            $height = rand(300, 500);
            
            $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="{$height}" viewBox="0 0 400 {$height}">
  <rect width="400" height="{$height}" fill="{$color}"/>
  <text x="200" y="{($height/2)}" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="20" dy=".3em">
    {$postData['title']}
  </text>
</svg>
SVG;

            $fullPath = $storagePath . '/' . $filename;
            file_put_contents($fullPath, $svg);
            
            // Create the post
            $post = Post::create([
                'title' => $postData['title'],
                'description' => $postData['description'],
                'image_path' => 'pinterest-ish/' . $filename,
                'user_id' => null,
            ]);

            // Attach tags
            $tagIds = Tag::whereIn('slug', $postData['tags'])->pluck('id');
            $post->tags()->attach($tagIds);

            $this->command->info("Created post: {$postData['title']}");
        }

        $this->command->info('Seeding completed!');
    }
}
