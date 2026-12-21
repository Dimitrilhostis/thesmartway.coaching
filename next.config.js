/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: '/roadmaps', destination: '/boutique', permanent: false }]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
}

module.exports = nextConfig
