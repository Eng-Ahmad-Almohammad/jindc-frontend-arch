/**
 * Image configuration utility for Next.js Image component
 * Handles dynamic hostname configuration for development and production
 */

export function getImageRemotePatterns() {
  const patterns = [
    // Local development
    {
      protocol: 'http' as const,
      hostname: 'localhost',
      port: '8088',
      pathname: '/api/v1/dashboard/**',
    },
    // ngrok patterns
    {
      protocol: 'https' as const,
      hostname: '*.ngrok-free.app',
      pathname: '/api/v1/dashboard/**',
    },
    {
      protocol: 'http' as const,
      hostname: '*.ngrok-free.app',
      pathname: '/api/v1/dashboard/**',
    },
    {
      protocol: 'https' as const,
      hostname: '*.ngrok.io',
      pathname: '/api/v1/dashboard/**',
    },
    {
      protocol: 'http' as const,
      hostname: '*.ngrok.io',
      pathname: '/api/v1/dashboard/**',
    },
  ];

  // Add specific ngrok hostname if provided via environment variable
  const ngrokHostname = process.env.NEXT_PUBLIC_NGROK_HOSTNAME;
  if (ngrokHostname) {
    patterns.push({
      protocol: 'https' as const,
      hostname: ngrokHostname,
      pathname: '/api/v1/dashboard/**',
    });
    patterns.push({
      protocol: 'http' as const,
      hostname: ngrokHostname,
      pathname: '/api/v1/dashboard/**',
    });
  }

  return patterns;
}
