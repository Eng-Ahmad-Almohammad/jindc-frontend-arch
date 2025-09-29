# Docker Setup for JINDC Frontend

This project uses a multi-stage Dockerfile optimized for Turborepo with separate production images for each application.

## Project Structure

- **admins**: Admin dashboard (port 3000)
- **public**: Public-facing application (port 3001)

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d --build

# Stop services
docker-compose down
```

### Using Docker directly

#### Build individual services:

```bash
# Build admins service
docker build --target admins_runner -t jindc-admins .

# Build public service
docker build --target public_runner -t jindc-public .
```

#### Run individual services:

```bash
# Run admins service
docker run -p 3000:3000 jindc-admins

# Run public service
docker run -p 3001:3001 jindc-public
```

## Dockerfile Structure

The Dockerfile uses a multi-stage build approach:

1. **base**: Node.js 20 Alpine base image
2. **deps**: Install dependencies using pnpm
3. **builder**: Build all applications using Turborepo
4. **admins_runner**: Production image for admins app
5. **public_runner**: Production image for public app

## Key Features

- **Standalone Output**: Next.js standalone mode for optimized production builds
- **Multi-stage Build**: Separate build and runtime stages for smaller images
- **Turborepo Integration**: Leverages Turborepo's caching for faster builds
- **Security**: Non-root user execution
- **Optimized Dependencies**: Only production dependencies in final images

## Environment Variables

Both services support standard Next.js environment variables:

- `NODE_ENV=production` (set automatically)
- `PORT` (3000 for admins, 3001 for public)
- `HOST=0.0.0.0` (set automatically)

## Development vs Production

### Development

```bash
# Use Turborepo for development
pnpm dev
```

### Production

```bash
# Use Docker for production
docker-compose up --build
```

## Troubleshooting

### Build Issues

- Ensure all dependencies are properly installed: `pnpm install`
- Check that Next.js configs have `output: 'standalone'` enabled
- Verify Turborepo build works locally: `pnpm build`

### Runtime Issues

- Check container logs: `docker-compose logs [service-name]`
- Verify ports are not in use: `netstat -tulpn | grep :3000`
- Ensure proper file permissions in the container

### Performance

- The multi-stage build optimizes for production
- Each service only includes necessary files
- Shared dependencies are properly cached
