const scope = self.registration.scope
const prefix = 'dev-toolbox:' + scope + ':'
const cacheName = prefix + '__BUILD_REVISION__'
const files = [/* __PRECACHE_FILES__ */]
const assetUrls = new Set(files.map(file => new URL(file, scope).href))
const entry = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...assetUrls].map(url => new Request(url, { cache: 'reload' })))
  })())
})

// Leave a new release waiting until the previous release's windows are closed.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  let key = url.href
  if (event.request.mode === 'navigate') {
    url.search = ''
    if (url.href !== scope && url.href !== entry) return
    key = entry
  }
  if (assetUrls.has(key)) {
    event.respondWith(caches.open(cacheName).then(async cache =>
      await cache.match(key) || fetch(event.request)))
  }
})
