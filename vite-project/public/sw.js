const CACHE_NAME = 'movie-quiz-v4';
const ASSETS = [
  './',
  './index.html',
  './data.json',
  './manifest.json',
  './images/icons/logo-192.png',
  './images/icons/logo-512.png',
  'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css'
];

// Проверяем, находимся ли мы в dev режиме
const isDev = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

// Установка: кешируем ресурсы
self.addEventListener('install', (event) => {
  // В dev режиме не кешируем ничего
  if (isDev) return;

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Активация: чистим старый кеш
self.addEventListener('activate', (event) => {
  // В dev режиме не чистим кеш
  if (isDev) return;

  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
});

// Стратегия: сначала лезем в сеть, если нет — берем из кеша
self.addEventListener('fetch', (event) => {
  // В dev режиме не перехватываем запросы
  if (isDev) return;

  // Игнорируем Vite dev server ресурсы
  if (event.request.url.includes('@vite') ||
      event.request.url.includes('hot-update') ||
      event.request.url.includes('__vite_ping')) {
    return;
  }

  // Игнорируем внешние ресурсы типа placeholder.com
  if (!event.request.url.startsWith(self.location.origin) &&
      !event.request.url.includes('unpkg.com') &&
      !event.request.url.includes('firebasedatabase.app') &&
      !event.request.url.includes('gstatic.com')) {
    return;
  }

  // Network first, then cache
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone and cache successful responses
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache
        return caches.match(event.request);
      })
  );
});

// ===== PUSH NOTIFICATIONS =====
self.addEventListener('push', (event) => {
  console.log('Push received:', event);
  
  let data = {
    title: 'Movie Quiz',
    body: 'You have a new message!',
    icon: '/images/icons/logo-192.png',
    badge: '/images/icons/logo-192.png'
  };
  
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }
  
  const options = {
    body: data.body,
    icon: data.icon || '/images/icons/logo-192.png',
    badge: data.badge || '/images/icons/logo-192.png',
    vibrate: [200, 100, 200],
    tag: 'chat-notification',
    renotify: true,
    data: {
      url: data.url || '/',
      userId: data.userId
    },
    actions: [
      { action: 'open', title: 'Open Chat' },
      { action: 'close', title: 'Dismiss' }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  event.notification.close();
  
  if (event.action === 'close') {
    return;
  }
  
  // Open or focus the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // If app is open, focus it
        for (const client of clientList) {
          if (client.url.includes('index.html') && 'focus' in client) {
            try {
              client.postMessage({ type: 'openChat' });
            } catch (e) {
              console.warn('Failed to post message to client:', e);
            }
            return client.focus();
          }
        }
        // Otherwise open new window
        if (clients.openWindow) {
          return clients.openWindow('/index.html#chat');
        }
      })
  );
});