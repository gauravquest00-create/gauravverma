import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  basePath: '/gavracadminportal',
  devIndicators: false,
  images: {
    unoptimized: true
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/gavracadminportal',
        basePath: false,
        permanent: false
      }
    ];
  }
};

export default nextConfig;
