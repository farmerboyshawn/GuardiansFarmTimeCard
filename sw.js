const CACHE_NAME = 'guardian-timecard-v21'

self.addEventListener('install', (event) => {
  const base = self.registration.scope
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll([
      base,
      new URL('app.js', base).toString(),
      new URL('styles.css', base).toString(),
      new URL('manifest.webmanifest', base).toString(),
      new URL('icons/guardian-farm-192.png', base).toString(),
      new URL('icons/guardian-farm-512.png', base).toString(),
      new URL('icons/guardian-farm-maskable-512.png', base).toString(),
       new URL('icons/apple-touch-icon.png', base).toString(),
      new URL('guardians-farm-logo.jpg', base).toString(),
    ])),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
    )),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return
  event.respondWith(
    caches.match(event.request, { ignoreVary: true }).then((cached) => cached || fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone()
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
      }
      return response
    }).catch(async () => {
      if (event.request.mode === 'navigate') {
        const cachedPage = await caches.match(new URL('./', self.registration.scope).toString(), { ignoreVary: true })
        if (cachedPage) return cachedPage
      }
      throw new Error('This page is not available offline yet.')
    })),
  )
})
