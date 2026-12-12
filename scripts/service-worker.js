/* global shellVersion, shellPaths */
const workerScope = new URL(self.registration.scope)
const ownedCache = 'livesportos:' + encodeURIComponent(workerScope.pathname) + ':'
const shellCache = ownedCache + 'shell-' + shellVersion
const dataCache = ownedCache + 'catalog-v1'
const root = new URL('./', workerScope)
const catalogue = new URL('data/catalog.json', root)
const revocation = new URL('revocations.json', root)
const assets = new Set(shellPaths.map(path => new URL(path, root).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(shellCache).then(cache => cache.addAll(shellPaths.map(path =>
    new Request(new URL(path, root), { cache: 'reload', redirect: 'error' }),
  ))))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(ownedCache + 'shell-') && key !== shellCache).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return

  if (url.pathname === revocation.pathname) {
    event.respondWith(fetch(revocation, { cache: 'no-store', credentials: 'same-origin', redirect: 'error' }))
    return
  }

  if (url.href === catalogue.href) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (!response.ok) throw new Error('Invalid catalogue response')
        return response
      } catch {
        const cached = await caches.match(catalogue, { cacheName: dataCache })
        if (!cached) return Response.error()
        const headers = new Headers(cached.headers)
        headers.set('x-livesportos-cache', 'catalog')
        return new Response(cached.body, { headers })
      }
    })())
    return
  }

  if (request.mode === 'navigate' && (url.pathname === root.pathname || url.pathname === root.pathname + 'index.html')) {
    event.respondWith((async () => {
      try { return await fetch(request) } catch {
        return (await caches.match(root, { cacheName: shellCache })) ?? Response.error()
      }
    })())
    return
  }

  if (assets.has(url.href)) {
    event.respondWith((async () => (await caches.match(url, { cacheName: shellCache })) ?? fetch(request))())
  }
})
