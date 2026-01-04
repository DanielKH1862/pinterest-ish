// API Configuration
const config = {
  // Use Next.js proxy to avoid CORS issues
  // In production, update this to your actual API URL
  API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL || "/laravel-api",

  // Storage URL for images
  STORAGE_BASE_URL:
    process.env.NEXT_PUBLIC_STORAGE_URL || "/laravel-storage",
};

export default config;
