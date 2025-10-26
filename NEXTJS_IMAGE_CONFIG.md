# Next.js Image Configuration for ngrok

## Problem

The error `Invalid src prop (https://acc441d21b1f.ngrok-free.app/api/v1/dashboard/17/thumbnail/...) on next/image, hostname "acc441d21b1f.ngrok-free.app" is not configured under images in your next.config.js` occurs because Next.js requires external hostnames to be explicitly configured for security reasons.

## Solution

### 1. Updated Next.js Configurations

Both `apps/public/next.config.ts` and `apps/admins/next.config.ts` have been updated to include comprehensive image remote patterns:

```typescript
import type { NextConfig } from 'next';
import { getImageRemotePatterns } from './lib/utils/image-config';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: getImageRemotePatterns(),
  },
};

export default nextConfig;
```

### 2. Dynamic Image Configuration Utility

Created `lib/utils/image-config.ts` in both apps that provides:

- Support for localhost development
- Support for ngrok tunnels (both .ngrok-free.app and .ngrok.io)
- Dynamic hostname configuration via environment variables
- Both HTTP and HTTPS protocols

### 3. Environment Variable Support

You can now set a specific ngrok hostname via environment variable:

```env
# In your .env.local file
NEXT_PUBLIC_NGROK_HOSTNAME=acc441d21b1f.ngrok-free.app
```

### 4. Supported Patterns

The configuration now supports:

- `localhost:8088` (local development)
- `*.ngrok-free.app` (ngrok free tier)
- `*.ngrok.io` (ngrok paid tier)
- Specific hostnames via `NEXT_PUBLIC_NGROK_HOSTNAME`

### 5. How to Use

1. **For Development with ngrok:**

   ```bash
   # Set the ngrok hostname in your .env.local
   echo "NEXT_PUBLIC_NGROK_HOSTNAME=your-ngrok-hostname.ngrok-free.app" >> apps/public/.env.local
   echo "NEXT_PUBLIC_NGROK_HOSTNAME=your-ngrok-hostname.ngrok-free.app" >> apps/admins/.env.local
   ```

2. **Restart your development server:**

   ```bash
   pnpm dev
   ```

3. **The configuration will automatically include your ngrok hostname**

### 6. Troubleshooting

If you're still getting the error:

1. **Check your ngrok URL format:**
   - Make sure it's `https://your-hostname.ngrok-free.app`
   - Not `http://your-hostname.ngrok-free.app:8000`

2. **Restart the development server:**
   - Next.js config changes require a restart

3. **Check the environment variable:**
   - Make sure `NEXT_PUBLIC_NGROK_HOSTNAME` is set correctly
   - The hostname should not include `https://` or `http://`

4. **Verify the path:**
   - The configuration expects paths like `/api/v1/dashboard/**`
   - Make sure your image URLs match this pattern

### 7. Production Considerations

For production, you should:

1. **Use a fixed domain** instead of ngrok
2. **Configure proper CORS** on your backend
3. **Use HTTPS** for all external image sources
4. **Consider using a CDN** for better performance

### 8. Example Environment Variables

```env
# Development with ngrok
NEXT_PUBLIC_BASE_BACKEND_API=https://acc441d21b1f.ngrok-free.app
NEXT_PUBLIC_BASE_SUPERSET_API=https://acc441d21b1f.ngrok-free.app
NEXT_PUBLIC_NGROK_HOSTNAME=acc441d21b1f.ngrok-free.app

# Production
NEXT_PUBLIC_BASE_BACKEND_API=https://api.yourdomain.com
NEXT_PUBLIC_BASE_SUPERSET_API=https://superset.yourdomain.com
```

This solution provides a flexible and secure way to handle dynamic ngrok URLs while maintaining security best practices.
