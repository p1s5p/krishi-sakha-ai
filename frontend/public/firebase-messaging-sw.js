// Scripts import for Firebase App and Messaging in Service Workers
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing senderId
const firebaseConfig = {
  apiKey: "api-key-placeholder",
  authDomain: "auth-domain-placeholder",
  projectId: "project-id-placeholder",
  storageBucket: "storage-bucket-placeholder",
  messagingSenderId: "1234567890", // default placeholder, overridden by browser dynamically
  appId: "app-id-placeholder"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message: ', payload);

  const notificationTitle = payload.notification.title || 'Krishi Sakha AI Alert';
  const notificationOptions = {
    body: payload.notification.body || 'New agricultural advisory alert received.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    data: {
      url: payload.data?.url || '/notifications',
      timestamp: payload.data?.timestamp || new Date().toISOString()
    }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Intercept notification clicks to open specific tabs
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/notifications';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus if tab already open, otherwise open new
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
