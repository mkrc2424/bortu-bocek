/* Uygulama olarak kurulabilmesi için gerekli küçük dosya. Hiçbir şeyi saklamaz, her zaman internetteki son sürümü açar. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
