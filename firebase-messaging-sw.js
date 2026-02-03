// Firebase Messaging Service Worker
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCQoSxwsoskZSL3d-7QprIGSPSWLakc4Bw",
  authDomain: "movie-quiz-c7919.firebaseapp.com",
  databaseURL: "https://movie-quiz-c7919-default-rtdb.firebaseio.com",
  projectId: "movie-quiz-c7919",
  storageBucket: "movie-quiz-c7919.firebasestorage.app",
  messagingSenderId: "367422043293",
  appId: "1:367422043293:web:1abc5a6260d096a28c7074"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Background message received:', payload);
  
  const notificationTitle = payload.notification?.title || 'Movie Quiz';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: '/images/icons/icon-192x192.png',
    badge: '/images/icons/icon-72x72.png',
    tag: payload.data?.tag || 'movie-quiz-notification',
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  event.notification.close();

  // Open or focus the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // If app is already open, focus it
        for (const client of clientList) {
          if (client.url.includes('movie-quiz') && 'focus' in client) {
            return client.focus();
          }
        }
        // Otherwise open new window
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
  );
});
