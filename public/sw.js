self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

// Handles server-sent push payloads (future server integration)
self.addEventListener('push', event => {
  if (!event.data) return
  const { title = 'Study Reminder', body = '', tag = 'study-reminder' } = event.data.json()
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag,
      requireInteraction: true,
    })
  )
})

// Handles notifications fired from the main thread via registration.showNotification()
self.addEventListener('notificationclick', event => {
  event.notification.close()
  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(list => {
        for (const client of list) {
          if ('focus' in client) return client.focus()
        }
        if (clients.openWindow) return clients.openWindow('/')
      })
  )
})
