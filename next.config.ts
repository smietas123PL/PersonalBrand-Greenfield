import type { NextConfig } from 'next';

// Standard Next static rendering, not output: export. No custom API or backend.
// This bootstrap has no release profile; indexing is always disabled.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
};
export default nextConfig;
