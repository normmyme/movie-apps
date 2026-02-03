const CACHE_NAME = 'movie-quiz-v2';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './data.json',
  './manifest.json',
  'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css'
];

// Установка: кешируем ресурсы
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Активация: чистим старый кеш
self.addEventListener('activate', (event) => {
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
  // Игнорируем внешние ресурсы типа placeholder.com
  if (!event.request.url.startsWith(self.location.origin) && 
      !event.request.url.includes('unpkg.com') &&
      !event.request.url.includes('firebasedatabase.app') &&
      !event.request.url.includes('gstatic.com')) {
    return;
  }
  
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
      .then(response => response || fetch(event.request))
  );
});