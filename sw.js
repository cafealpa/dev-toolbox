const scope = self.registration.scope
const prefix = 'dev-toolbox:' + scope + ':'
const cacheName = prefix + 'bd2764a43f5cb103abf572a140b50bed71a0be05dba2ece753246853206bfe74'
const files = ["assets/CopyButton-B19qZLp7.js","assets/CopyButton-Bwzy6Fy5.css","assets/EncodingWorkspace-CYve3xK-.css","assets/EncodingWorkspace-f_hwn2Vx.js","assets/MediaWorkspace-CFaNot1o.js","assets/MediaWorkspace-Y2IYVJTP.css","assets/PanelSplitter-BTZ9POxK.js","assets/PanelSplitter-C7b7NyB3.css","assets/Tool-4f4uA8Hq.js","assets/Tool-BWn1ZNQe.js","assets/Tool-BvGFrWL-.js","assets/Tool-ChOtc_mi.js","assets/Tool-CkXwI9ch.js","assets/Tool-D0-MQ9jp.js","assets/Tool-DAVFKuWy.js","assets/Tool-DEnTRMFF.css","assets/Tool-DRIdpv3q.js","assets/Tool-DwXnROdG.js","assets/Tool-hSLRwhkC.js","assets/UtilityForm-CjvEWNhq.css","assets/UtilityForm-DFAh_yT1.js","assets/bytes-C5kNgAhb.js","assets/dist-5mVUpi1b.js","assets/dist-BZFVPWzC.js","assets/dist-Cy7uEJee.js","assets/dist-D7mbJkT5.js","assets/dist-DEJmI7_7.js","assets/dist-HQE3mIUt.js","assets/dist-JfaJIA5M.js","assets/image-DSFR5lSn.js","assets/index-Cw6a0mPC.js","assets/index-D64DdUDX.css","assets/index.esm-BhvvFi7B.js","assets/integer-DREWuQIN.js","assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","assets/json-avWYLHzW.js","assets/lines-DHWj7sAH.js","assets/logic-0dY1ZtEM.js","assets/logic-BBH0voKw.js","assets/logic-BK4Z-QPq.js","assets/logic-BM13VpuA.js","assets/logic-BNqg0OgA.js","assets/logic-BTkcsU19.js","assets/logic-BWGh8Qog.js","assets/logic-BYMnE7cB.js","assets/logic-Bd5nAThB.js","assets/logic-BiFsDY8H.js","assets/logic-BrPvEHRL.js","assets/logic-Bv1h4Zmv.js","assets/logic-C72mrkVV.js","assets/logic-CHh9fDDD.js","assets/logic-CQSqUFNX.js","assets/logic-CURwktS0.js","assets/logic-CwIbu493.js","assets/logic-D1c5Fjhj.js","assets/logic-D6fHCCbn.js","assets/logic-DHmAJkAh.js","assets/logic-DI88aILM.js","assets/logic-DUE5gETt.js","assets/logic-DWry0uLC.js","assets/logic-DqairiYY.js","assets/logic-DsyPdwT0.js","assets/logic-DwpJLtY8.js","assets/logic-Dxpernnk.js","assets/logic-Udt-fT03.js","assets/logic-XZ7nw8-X.js","assets/logic-Zz9Tmj00.js","assets/logic-e8gjRTV-.js","assets/logic-gNkE_Wqn.js","assets/logic-qnLpRwYS.js","assets/match.worker-CKwpmU7E.js","assets/random-KfxvqYap.js","assets/rolldown-runtime-9C0vUP4u.js","assets/schema-BCazQrPs.js","icons/icon-192.png","icons/icon-512.png","index.html","licenses/dependencies.md","licenses/jetbrains-mono.txt","licenses/tailwindcss.txt","manifest.webmanifest","terminal.svg"]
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
