import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { NextConfig } from 'next'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  output: 'standalone',
  // 限制在 client 包内追踪，避免 standalone 软链甩到 monorepo 外的 pnpm store
  outputFileTracingRoot: path.join(__dirname),
  transpilePackages: ['@atoms/components'],
}

export default nextConfig
