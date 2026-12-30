const names = { notice: 'School notice', meeting: 'School meeting', important: 'Important alert', vacancy: 'School vacancy' };

function schoolUrl(path) {
  try {
    const address = new URL(path, self.location.origin);
    if (address.origin === self.location.origin && ['/updates/', '/vacancies/'].includes(address.pathname)) return address.href;
  } catch {
    // Unrecognised destinations fall back to the school updates page.
  }
  return new URL('/updates/', self.location.origin).href;
}

self.addEventListener('push', event => {
  let update;
  try { update = event.data?.json(); } catch { return; }
  if (!update || typeof update.title !== 'string') return;
  event.waitUntil(self.registration.showNotification(update.title, {
    body: names[update.category] || 'Diopong Primary School update',
    icon: '/school-crest.png', tag: update.tag,
    data: { url: schoolUrl(update.path) }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(schoolUrl(event.notification.data?.url)));
});
