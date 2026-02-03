// Firebase Messaging Service Worker
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBioRAij6OlwcL1Uz1UYQnvoFtAs_g4lLw",
  authDomain: "movie-quiz-c7919.firebaseapp.com",
  databaseURL: "https://movie-quiz-c7919-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "movie-quiz-c7919",
  storageBucket: "movie-quiz-c7919.firebasestorage.app",
  messagingSenderId: "927652239463",
  appId: "1:927652239463:web:5600357409449920245cc2",
  measurementId: "G-PK1N7DPY85"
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
