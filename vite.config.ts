import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { offlineApp } from './scripts/pwa/build.ts'
import pkg from './package.json' with { type: 'json' }

export default defineConfig(({ command }) => {
  const dev = command === 'serve'
  const policy = [
    "default-src 'none'", "base-uri 'none'", "object-src 'none'",
    "script-src 'self'" + (dev ? " 'unsafe-inline'" : ""),
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", "worker-src 'self'", "manifest-src 'self'",
    dev ? "connect-src 'self' ws: wss:" : "connect-src 'none'", "form-action 'none'"
  ].join('; ')
  return {
    base: './',
    build: { license: { fileName: 'licenses/dependencies.md' } },
    plugins: [svelte(), tailwindcss(), offlineApp(), {
      name: 'workbench-security-policy',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace('%CSP%', policy) },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: '_headers', source:
          '/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n' +
          ['/', '/index.html', '/assets/*'].map(path => path + '\n  Content-Security-Policy: ' + policy + "; frame-ancestors 'none'\n").join('') +
          "/sw.js\n  Content-Security-Policy: default-src 'none'; connect-src 'self'\n  Cache-Control: no-cache\n"
        })
      }
    }],
    resolve: { alias: { $lib: fileURLToPath(new URL('./src/shared', import.meta.url)) } },
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    test: { include: ['src/**/*.test.ts'], environment: 'node' }
  }
})
