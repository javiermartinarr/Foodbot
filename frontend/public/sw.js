// Service Worker ligero para habilitar instalación PWA (iOS / Android) sin cachear APIs
const CACHE_NAME = 'foodbot-shell-v1'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  // Passthrough directo a red (siempre datos frescos de Supabase y /api/chat)
  if (event.request.method !== 'GET') return
  event.respondWith(fetch(event.request))
})
