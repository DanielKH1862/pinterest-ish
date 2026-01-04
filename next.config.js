/** @type {import('next').NextConfig} */
module.exports = {
  output: "standalone",

  // Proxy API requests to Laravel backend
  // Use host.docker.internal when running in Docker, or 127.0.0.1 for local dev
  async rewrites() {
    const apiHost = process.env.API_HOST || 'host.docker.internal';
    return [
      {
        source: '/laravel-api/:path*',
        destination: `http://${apiHost}:8000/api/:path*`,
      },
      {
        source: '/laravel-storage/:path*',
        destination: `http://${apiHost}:8000/storage/:path*`,
      },
    ];
  },
};

