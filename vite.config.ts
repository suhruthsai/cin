import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Added to the finished page only: Vite's own dev server needs connections that this forbids.
const policy = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self'",
  "connect-src 'none'", "form-action 'none'", "base-uri 'none'",
].join('; ')

export default defineConfig({
  base: './', // works on Vercel and on GitHub Pages, our spare host
  plugins: [
    react(),
    {
      name: 'keep-pasted-lists-private',
      apply: 'build',
      transformIndexHtml: () => [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' },
      ],
    },
  ],
  build: { assetsInlineLimit: 0 },
  test: { include: ['tests/**/*.test.ts'] },
})
