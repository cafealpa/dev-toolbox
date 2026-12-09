import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'

async function listFiles(directory: string): Promise<string[]> {
  const paths: string[] = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      for (const file of await listFiles(join(directory, entry.name))) paths.push(entry.name + '/' + file)
    } else if (entry.isFile()) {
      paths.push(entry.name)
    }
  }
  return paths
}

export function offlineApp(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'dev-toolbox-offline-app',
    apply: (_, env) => env.command === 'build' && env.mode !== 'portable',
    configResolved(resolved) { config = resolved },
    transformIndexHtml() {
      return [
        { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './icons/icon-192.png' }, injectTo: 'head' },
      ]
    },
    async writeBundle() {
      // Read the final build so public files, the regex worker and lazy tools are all included.
      const dist = resolve(config.root, config.build.outDir)
      const files = (await listFiles(dist)).filter(path => path !== 'sw.js' && path !== '_headers').sort()
      const hash = createHash('sha256')
      for (const path of files) {
        hash.update(path + '\0').update(createHash('sha256').update(await readFile(join(dist, path))).digest())
      }
      const template = await readFile(join(config.root, 'scripts/pwa/service-worker.js'), 'utf8')
      hash.update(template)
      await writeFile(join(dist, 'sw.js'), template
        .replace('__BUILD_REVISION__', hash.digest('hex'))
        .replace('[/* __PRECACHE_FILES__ */]', JSON.stringify(files)))
    },
  }
}
