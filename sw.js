/* ==========================================================================
   west /tech — Service Worker para Notificações Web Push Reais
   Recebe alertas do Dionywest Tech mesmo com o site fechado!
   ========================================================================== */

self.addEventListener('push', (event) => {
  let data = { title: 'west /tech — Novidade!', body: 'Há conteúdo novo no Dionywest Tech.', url: '/' };
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: 'assets/hero-ai.jpg',
      badge: 'assets/hero-ai.jpg',
      data: { url: data.url || '/' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
