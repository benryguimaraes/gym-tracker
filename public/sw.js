// Shows the rest alert on iOS versions that don't display the message themselves.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let n = {};
  try { n = event.data.json().notification; } catch { /* still show something */ }
  event.waitUntil(self.registration.showNotification(n.title ?? "Rest's up", { body: n.body ?? 'Time for your next set', tag: 'rest' }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: 'window' });
    return open ? open.focus() : self.clients.openWindow('/');
  })());
});
