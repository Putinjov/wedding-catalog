import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { redirects } from './redirects'
import { getAllowedDevOrigins } from './src/config/dev-origins'
import { imageQualities } from './src/config/images'
import { getPrivateBookingHeaderRules } from './src/config/indexation'
import { getServerSideOrigin, normalizePublicAssetOrigin } from './src/config/site-url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const remoteImageOrigins = Array.from(
  new Set(
    [getServerSideOrigin(), normalizePublicAssetOrigin(process.env.R2_PUBLIC_URL)].filter(
      (origin): origin is string => Boolean(origin),
    ),
  ),
)

const baselineSecurityHeaders = [
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
]

if (process.env.NODE_ENV === 'production') {
  baselineSecurityHeaders.push({
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  })
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getAllowedDevOrigins(),
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    // Payload generates responsive image sizes in R2; avoid billable Vercel transformations.
    unoptimized: true,
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        pathname: '/brand/**',
      },
      {
        pathname: '/media/**',
      },
    ],
    qualities: [...imageQualities],
    remotePatterns: remoteImageOrigins.map((origin) => {
      const url = new URL(origin)

      return {
        hostname: url.hostname,
        pathname: `${url.pathname.replace(/\/+$/, '') || ''}/**`,
        port: url.port,
        protocol: url.protocol.replace(':', '') as 'http' | 'https',
      }
    }),
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: baselineSecurityHeaders,
      },
      ...getPrivateBookingHeaderRules(),
      {
        source: '/brand/hero-v1/:file',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  redirects,
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
