import { createHash } from 'node:crypto'
import { cp, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

const root = fileURLToPath(new URL('../../', import.meta.url))
const path = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))
const pkg = JSON.parse(await readFile(path('package.json'), 'utf8'))
const icon = (await readFile(path('public/terminal.svg'))).toString('base64')

// File URLs have opaque origins. Inline the app, its lazy tools, the worker and
// fonts so opening the download never needs a network or sibling-file request.
await build({
  root,
  configFile: false,
  mode: 'portable',
  publicDir: false,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    alias: [
      { find: '$lib', replacement: path('src/shared') },
      { find: './match.worker.ts?worker', replacement: path('src/tools/regex-tester/match.worker.ts') + '?worker&inline' },
    ],
  },
  plugins: [svelte(), tailwindcss(), {
    name: 'single-file-download',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const chunks = Object.values(bundle).filter(file => file.type === 'chunk')
        const styles = Object.values(bundle).filter(file => file.type === 'asset' && file.fileName.endsWith('.css'))
        if (chunks.length !== 1 || styles.length !== 1) throw new Error('Expected one portable JS and CSS bundle.')
        const script = chunks[0].code.replace(/<\/script/gi, '<\\/script').replace(/\r\n?/g, '\n')
        const hash = createHash('sha256').update(script).digest('base64')
        const policy = [
          "default-src 'none'", "base-uri 'none'", "form-action 'none'",
          `script-src 'sha256-${hash}'`, "style-src 'unsafe-inline'",
          'font-src data:', 'img-src data: blob:', 'worker-src blob:', "connect-src 'none'",
        ].join('; ')
        const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#202126">
<title>Dev Toolbox · Developer Workbench</title>
<link rel="icon" href="data:image/svg+xml;base64,${icon}">
<style>${styles[0].source}</style>
</head><body><div id="app"></div><script>${script}</script></body></html>`
        delete bundle[chunks[0].fileName]
        delete bundle[styles[0].fileName]
        this.emitFile({ type: 'asset', fileName: 'DevToolbox.html', source: html })
      },
    },
  }],
  build: {
    outDir: 'dist-portable',
    license: { fileName: 'licenses/dependencies.md' },
    lib: { entry: path('src/main.ts'), name: 'DevToolbox', formats: ['iife'] },
    rolldownOptions: { output: { codeSplitting: false } },
  },
})

await cp(path('public/licenses'), path('dist-portable/licenses'), { recursive: true })
await cp(path('scripts/release/START-HERE.txt'), path('dist-portable/START-HERE.txt'))
