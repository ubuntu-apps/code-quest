/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { createReadStream } from 'node:fs'
import { cp } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { Plugin } from 'vite'
import { packRust } from './scripts/rust-files.mjs'
import { CLANG_CACHE, CLANG_CDN_BASE, PYODIDE_CACHE, PYODIDE_CDN_BASE, RUST_CACHE, RUST_PATH, WEBR_CACHE, WEBR_CDN_BASE } from './src/runtimeVersions'

/** Matches URLs that start with `base` (workbox matches cross-origin RegExps from the start). */
function startsWith(base: string): RegExp {
  return new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
}

/** The Rust compiler's files (scripts/rust-files.mjs): served in development, and copied into the build. */
function rustFiles(): Plugin {
  let outDir = ''
  return {
    name: 'codequest-rust-files',
    configResolved(config) {
      if (config.command === 'build') outDir = join(config.root, config.build.outDir)
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0] ?? ''
        if (!path.startsWith(`${server.config.base}${RUST_PATH}`)) return next()
        packRust().then((files) => {
          const file = files.find((name) => basename(name) === basename(path))
          if (!file) return next()
          response.setHeader('Content-Type', 'application/octet-stream')
          createReadStream(file).pipe(response)
        }, next)
      })
    },
    async closeBundle() {
      if (!outDir) return
      // With their dates, so that a deploy sees that they haven't changed.
      for (const file of await packRust()) await cp(file, join(outDir, RUST_PATH, basename(file)), { preserveTimestamps: true })
    },
  }
}

// CodeQuest lives at the root of codequest.appfront.cc. The old copy on GitHub Pages is
// built with CODEQUEST_BASE=/code-quest/ (see .github/workflows/deploy-pages.yml).
const base = process.env.CODEQUEST_BASE ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  build: {
    // iPhone 6 tops out at iOS 12 / Safari 12, which cannot parse optional
    // chaining (?.), nullish coalescing (??) or logical-assignment operators.
    // Down-level the whole bundle so the app boots on these old browsers.
    target: ['es2015', 'safari12'],
  },
  // The C workers load parts of the Clang package on demand, which needs module workers.
  worker: { format: 'es' },
  plugins: [
    react(),
    rustFiles(),
    VitePWA({
      // Ask before reloading into a new version (see src/pwaUpdate.ts).
      registerType: 'prompt',
      devOptions: {
        enabled: true,
        suppressWarnings: true,
      },
      // Offline support. The app shell, including public/pyodide-worker.js, is precached
      // by the default glob. Everything else is cached as it is used:
      workbox: {
        // Take control on the first visit, so lessons opened then are cached too.
        // (Updates still wait for the learner: registerType is 'prompt'.)
        clientsClaim: true,
        // Isolates the Rust course's page, for its compiler.
        importScripts: ['isolate-rust.js'],
        // Only the C course needs its compiler's worker (0.7 MB), so it is cached on first use.
        globIgnores: ['**/node_modules/**/*', '**/cCompilerWorker-*.js'],
        runtimeCaching: [
          {
            // Lessons: always try the network so content updates show up, and fall
            // back to the last copy when offline.
            urlPattern: /\/content\/.+\.json(\?.*)?$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'codequest-content',
              networkTimeoutSeconds: 4,
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Python runtime and packages. The URL is versioned, so files never change.
            urlPattern: startsWith(PYODIDE_CDN_BASE),
            handler: 'CacheFirst',
            options: {
              // Opaque (status 0) responses too: Pyodide's main script loads that way. A bad
              // one is dropped after a failed load (src/lib/runtimeCache.ts).
              cacheName: PYODIDE_CACHE,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // R runtime, also versioned.
            urlPattern: startsWith(WEBR_CDN_BASE),
            handler: 'CacheFirst',
            options: {
              cacheName: WEBR_CACHE,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // The C compiler, also versioned.
            urlPattern: startsWith(CLANG_CDN_BASE),
            handler: 'CacheFirst',
            options: {
              cacheName: CLANG_CACHE,
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // The Rust compiler, from this site, also versioned.
            urlPattern: new RegExp(`/${RUST_PATH.replaceAll('.', '\\.')}[^/]+$`),
            handler: 'CacheFirst',
            options: {
              cacheName: RUST_CACHE,
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // The worker that holds it (left out of the precache above; its name has a hash).
            urlPattern: /\/assets\/cCompilerWorker-[^/]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: CLANG_CACHE,
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      includeAssets: [
        'favicon.svg',
        'robots.txt',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-512x512-maskable.png',
      ],
      manifest: {
        id: base,
        name: 'CodeQuest',
        short_name: 'CodeQuest',
        description: 'Learn to code through quests of hands-on challenges.',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        display_override: ['standalone', 'fullscreen'],
        orientation: 'any',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'happy-dom',
    // infra/ has its own packages and tests (see infra/README.md).
    exclude: ['**/node_modules/**', 'infra/**'],
  },
})
