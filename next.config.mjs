const nextConfig = {
  outputFileTracingIncludes: {
    '/framer': ['./.v0-cms/**/*.md', './public/framer/index.html'],
    '/[slug]': ['./.v0-cms/**/*.md'],
    '/blog': ['./.v0-cms/**/*.md'],
    '/blog/[slug]': ['./.v0-cms/**/*.md'],
    '/books': ['./.v0-cms/**/*.md'],
  },
  async rewrites() {
    return [{ source: '/', destination: '/framer' }]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
