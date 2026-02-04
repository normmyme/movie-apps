// Notifications Module
import { database, VAPID_KEY } from '../firebase/config.js';
import { currentFirebaseUser, currentUserData, setMessaging, setNotificationsEnabled } from '../state/index.js';

let messaging = null;

/**
 * Initialize Firebase Messaging
 */
export async function initializeMessaging() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.log('Push notifications not supported');
      return false;
    }

    // Register service worker
    let swPath = '/sw.js';
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      swPath = 'sw.js';
    }

    const registration = await navigator.serviceWorker.register(swPath);
    console.log('Service Worker registered:', registration);

    messaging = firebase.messaging();
    setMessaging(messaging);
    
    return true;
  } catch (error) {
    console.error('Failed to initialize messaging:', error);
    return false;
  }
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('Notifications not supported');
    return false;
  }

  if (Notification.permission === 'granted') {
    setNotificationsEnabled(true);
    await subscribeToPush();
    return true;
  }

  if (Notification.permission !== 'denied') {
    const granted = await Notification.requestPermission() === 'granted';
    setNotificationsEnabled(granted);
    if (granted) {
      await subscribeToPush();
    }
    return granted;
  }

  return false;
}

/**
 * Subscribe to push notifications
 */
async function subscribeToPush() {
  try {
    if (!messaging && !await initializeMessaging()) {
      return null;
    }

    const token = await messaging.getToken({ vapidKey: VAPID_KEY });
    
    if (token && currentFirebaseUser) {
      console.log('FCM Token:', token);
      
      await database.ref('users/' + currentFirebaseUser.uid + '/fcmTokens/' + token.substring(0, 20)).set({
        token: token,
        createdAt: Date.now(),
        platform: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop'
      });
      
      console.log('FCM token saved to database');
      return token;
    }
  } catch (error) {
    console.error('Failed to get FCM token:', error);
  }
  
  return null;
}

/**
 * Setup foreground message handler
 */
export function setupForegroundMessaging() {
  if (!messaging) return;

  messaging.onMessage((payload) => {
    console.log('Foreground message received:', payload);
    
    const chatScreen = document.getElementById('chatScreen');
    if (chatScreen?.classList.contains('hidden') || !document.hasFocus()) {
      showNotification(
        payload.notification?.title || 'New Message',
        payload.notification?.body || '',
        payload.notification?.icon
      );
    }
  });
}

/**
 * Show browser notification
 */
export function showNotification(title, body, icon) {
  if (Notification.permission !== 'granted' || document.hasFocus()) {
    return;
  }

  const notification = new Notification(title, {
    body: body,
    icon: icon || '/images/icons/logo-192.png',
    badge: '/images/icons/logo-192.png',
    tag: 'chat-message',
    renotify: true,
    vibrate: [200, 100, 200]
  });

  notification.onclick = () => {
    window.focus();
    const chatBtn = document.querySelector('[data-nav="chat"]');
    if (chatBtn) chatBtn.click();
    notification.close();
  };

  setTimeout(() => notification.close(), 5000);
}

// Listen for messages from service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'openChat') {
      const chatBtn = document.querySelector('[data-nav="chat"]');
      if (chatBtn) chatBtn.click();
    }
  });
}
