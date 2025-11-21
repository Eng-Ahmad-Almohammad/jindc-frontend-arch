import type { NextConfig } from 'next';
import { getImageRemotePatterns } from './lib/utils/image-config';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: getImageRemotePatterns(),
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
  },
};

export default nextConfig;
