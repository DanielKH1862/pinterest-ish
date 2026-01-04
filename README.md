# Pinterest-ish 🌿

A beautiful Pinterest-inspired image gallery application with a refreshing green theme. Built with **Next.js** for the frontend and **Laravel** for the backend API, fully containerized with Docker.

![Next.js](https://img.shields.io/badge/Next.js-18+-black?logo=next.js)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![Laravel](https://img.shields.io/badge/Laravel-API-red?logo=laravel)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)

## ✨ Features

### Core Features
- **Masonry Grid Layout** - Pinterest-style responsive image grid with dynamic heights
- **Create Posts** - Upload images with titles, descriptions, and tags
- **Image Compression** - Automatic client-side image compression before upload
- **Infinite Scroll** - Load more posts with pagination support
- **Lazy Loading** - Optimized image loading for better performance
- **Post Details** - Individual post view with full-size images

### Mobile Experience
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Bottom Navigation** - Mobile-optimized bottom navbar for easy access
- **Hidden Headers** - Clean mobile interface with hidden desktop elements
- **Touch-friendly** - Large tap targets and smooth interactions

### Design
- **Green Theme** - Fresh, modern aesthetic with nature-inspired color palette
- **CSS Modules** - Scoped styling with no class name conflicts
- **Smooth Animations** - Hover effects and transitions for enhanced UX

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- npm, yarn, pnpm, or bun

### Running the Frontend (Next.js)

1. **Install dependencies:**

   ```bash
   npm install
   # or
   yarn install
   ```

2. **Configure environment:**

   Create a `.env.local` file with your API settings:

   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
   NEXT_PUBLIC_STORAGE_URL=http://localhost:8000/storage
   ```

3. **Run development server:**

   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. Open [http://localhost:3000/pinterest-ish](http://localhost:3000/pinterest-ish) in your browser.

### Running the Backend (Laravel)

1. **Navigate to Laravel directory:**

   ```bash
   cd laravel-docker-main
   ```

2. **Start with Docker Compose:**

   ```bash
   docker-compose up -d
   ```

   This will start:
   - **Laravel API** at `http://localhost:8000`
   - **Nginx** as reverse proxy
   - **MySQL** database

3. **Run migrations (first time only):**

   ```bash
   docker-compose exec app php artisan migrate
   ```

## 🐳 Docker Deployment

### Running Next.js with Docker Compose

The easiest way to deploy the Next.js frontend:

```bash
# Build and start the Next.js container
docker-compose up -d --build

# View running containers
docker ps

# Stop the container
docker-compose down
```

This will start:
- **Next.js App** at `http://localhost:3000`
- Configured to communicate with Laravel via `host.docker.internal`

### Building Manually

```bash
# Build the container
docker build -t pinterest-ish .

# Run the container
docker run -p 3000:3000 pinterest-ish
```

### Using Bun Runtime (Alternative)

```bash
# Build with Bun
docker build -f Dockerfile.bun -t pinterest-ish-bun .

# Run the container
docker run -p 3000:3000 pinterest-ish-bun
```

### Full Stack Deployment

For production, run both frontend and backend:

```bash
# Start Next.js frontend
docker-compose up -d

# Start Laravel backend (in separate terminal)
cd laravel-docker-main
docker-compose up -d
```

## 📁 Project Structure

```
nextjs-docker/
├── pages/
│   ├── pinterest-ish/              # Pinterest-ish application
│   │   ├── index.js                # Home page with masonry grid
│   │   ├── create.js               # Create new post page
│   │   ├── post/
│   │   │   └── [id].js             # Dynamic post detail page
│   │   └── pinterest-ish.module.css # Component styles
│   ├── api/                        # Next.js API routes
│   └── _app.js                     # App wrapper
├── lib/
│   ├── config.js                   # API configuration
│   ├── apiClient.js                # HTTP client wrapper
│   └── laravelService.js           # Laravel API service
├── styles/                         # Global styles
├── public/                         # Static assets
├── laravel-docker-main/            # Laravel backend
│   ├── laravel_app/                # Laravel application
│   ├── docker/                     # Docker configuration
│   │   └── nginx/
│   │       └── nginx.conf          # Nginx configuration
│   └── docker-compose.yml          # Backend services
├── docker-compose.yml              # Next.js Docker Compose
├── Dockerfile                      # Next.js Docker config
├── Dockerfile.bun                  # Bun-based Docker config
├── next.config.js                  # Next.js configuration
└── package.json                    # Dependencies
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Laravel API base URL | `/laravel-api` |
| `NEXT_PUBLIC_STORAGE_URL` | Laravel storage URL for images | `/laravel-storage` |

### Next.js Config (`next.config.js`)

The app is configured for standalone output with dynamic API proxy:

```js
module.exports = {
  output: "standalone",
  
  // Proxy API requests to Laravel backend
  // Uses host.docker.internal in Docker, or 127.0.0.1 for local dev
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
```

### API Configuration (`lib/config.js`)

API endpoints are configured in the lib directory. The configuration uses environment variables with fallback to proxy paths:

```js
const config = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "/laravel-api",
  STORAGE_BASE_URL: process.env.NEXT_PUBLIC_STORAGE_URL || "/laravel-storage",
};
```

## 🌐 API Endpoints

The Laravel backend provides the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts` | List all posts (paginated) |
| POST | `/api/posts` | Create a new post |
| GET | `/api/posts/{id}` | Get single post details |
| DELETE | `/api/posts/{id}` | Delete a post |

### Query Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `page` | Page number for pagination | `?page=2` |
| `per_page` | Number of items per page | `?per_page=12` |

### Create Post Request

```bash
curl -X POST http://localhost:8000/api/posts \
  -H "Accept: application/json" \
  -F "title=My Post" \
  -F "description=Post description" \
  -F "tags=art,design" \
  -F "image=@/path/to/image.jpg"
```

## 🔍 Troubleshooting

### Common Issues

#### CORS Errors
If you encounter CORS errors, ensure the Laravel backend has proper CORS configuration or use the Next.js proxy rewrites (configured by default).

#### Image Upload Fails (413 Error)
The image is too large. The client-side compression should handle most cases, but you can also:
- Check Nginx `client_max_body_size` in `laravel-docker-main/docker/nginx/nginx.conf`
- Adjust PHP `upload_max_filesize` and `post_max_size`

#### 502 Bad Gateway
Laravel container may not be running. Check with:
```bash
cd laravel-docker-main
docker-compose ps
docker-compose logs app
```

#### Images Not Loading
- Verify `NEXT_PUBLIC_STORAGE_URL` is correctly set
- Check Laravel storage symlink: `docker-compose exec app php artisan storage:link`

## ☁️ Deploying to Google Cloud Run

1. Install the [Google Cloud SDK](https://cloud.google.com/sdk/docs/install).

2. Authenticate:
   ```bash
   gcloud auth login
   ```

3. Build and submit:
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT-ID/pinterest-ish --project PROJECT-ID
   ```

4. Deploy:
   ```bash
   gcloud run deploy --image gcr.io/PROJECT-ID/pinterest-ish --project PROJECT-ID --platform managed --allow-unauthenticated
   ```

## 🛠️ Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `docker-compose up -d` | Start containerized app |

### Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js, React 18, CSS Modules |
| **Backend** | Laravel, PHP 8, MySQL |
| **Infrastructure** | Docker, Nginx, Docker Compose |

### Browser Support
- Chrome 90+
- Firefox 90+
- Safari 14+
- Edge 90+

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

**Made with 💚 and Next.js**
