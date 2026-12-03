// Coptic Khmi web app service worker. App shell precached; Bible JSON and same-origin
// GETs cached on demand. Cross-origin data (sheet sync, audio, videos) always goes to network.
const VERSION = 'khmi-shell-v20';
const RUNTIME = 'khmi-runtime-v12';
const PRECACHE = [
  "/coptic-khmi-web/",
  "/coptic-khmi-web/index.html",
  "/coptic-khmi-web/manifest.json",
  "/coptic-khmi-web/offline-manifest.json",
  "/coptic-khmi-web/icons/icon-192.png",
  "/coptic-khmi-web/icons/icon-512.png",
  "/coptic-khmi-web/icons/apple-touch-icon.png",
  "/coptic-khmi-web/apple-touch-icon.png",
  "/coptic-khmi-web/icons/apple-touch-icon-180.png",
  "/coptic-khmi-web/dist2/_expo/static/js/web/__common-ff6370a8740a85b4b1634a8dc9a5eefe.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/__expo-metro-runtime-ed4c1cfa6193d76fc294130e42bd1916.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/empty-module-0f3736f7e698a6accfd37ef9742f190d.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/entry-693ec7929c4a4ca27d06a4c0b0ba81fb.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/html2canvas-5eefb50e7aabe9db069664abc88e1bfb.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/index-08e11c9ec9256bc26073de4e0043df0a.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/index-705bac65761c0dbf976e1bc1cdfd357e.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/index-9c430bac3c0bb791ce7a9af33c2f367d.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/jspdf.es-5f346c9f8e9686f17b660bcbf13913f9.js",
  "/coptic-khmi-web/dist2/_expo/static/js/web/purify-9fa2115b43d36aaecef25daae3886d28.js",
  "/coptic-khmi-web/dist2/assets/assets/fonts/CSAvaVeni-Regular.e144f2aacf53d8643d983c85c867b1e2.ttf",
  "/coptic-khmi-web/dist2/assets/assets/fonts/ava_arsany.bdc2af915a7fe35fdf00e287e704a5fc.ttf",
  "/coptic-khmi-web/dist2/assets/assets/fonts/ava_our.35c3c08b9128d1847e9138bad62b5cfe.ttf",
  "/coptic-khmi-web/dist2/assets/assets/fonts/cairoNormal.e793edb57aaf4d59ac9e943cbf091937.ttf",
  "/coptic-khmi-web/dist2/assets/assets/fonts/coptic.3b6a1ef0da78676a4ebe4728bdb846a3.ttf",
  "/coptic-khmi-web/dist2/assets/assets/fonts/gabriel_arshiagelos.fc82424fe082fd9e0c5ce0a6faca7f1c.ttf",
  "/coptic-khmi-web/dist2/assets/assets/fonts/nishti.73601177a81058ac71273255508e7930.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/AntDesign.3f78af31cca60105799838a1a7a59fbd.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Entypo.31b5ffea3daddc69dd01a1f3d6cf63c5.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/EvilIcons.140c53a7643ea949007aa9a282153849.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Feather.ca4b48e04dc1ce10bfbddb262c8b835f.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome.b06871f281fee6b241d60582ae9369b9.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Brands.3b89dd103490708d19a95adcae52210e.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Regular.1f77739ca9ff2188b539c36f30ffa2be.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Solid.605ed7926cf39a2ad5ec2d1f9d391d3d.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Brands.56c8d80832e37783f12c05db7c8849e2.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Regular.370dd5af19f8364907b6e2c41f45dbbf.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Solid.adec7d6f310bc577f05e8fe06a5daccf.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Fontisto.b49ae8ab2dbccb02c4d11caaacf09eab.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Foundation.e20945d7c929279ef7a6f1db184a4470.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.6e435534bd35da5fef04168860a9b8fa.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialIcons.4e85bc9ebe07e0340c9c4fc2f6c38908.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Octicons.871378c6eab492a3e689a9385dc45a12.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/SimpleLineIcons.d2285965fe34b05465047401b8595dd0.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Zocial.1681f34aaca71b8dfb70756bca331eb2.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/200ExtraLight/Cairo_200ExtraLight.4ebc824ed5df082492eceb0969893ab7.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/300Light/Cairo_300Light.8078edb223451b37ee9e678c3b4b2f73.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/400Regular/Cairo_400Regular.5dacd3d88fa294c5c6263d4041a34935.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/500Medium/Cairo_500Medium.700c074c00ff17e59cc58449cfb85e75.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/600SemiBold/Cairo_600SemiBold.a847fd89b0c852cfaa85478f1ef88612.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/700Bold/Cairo_700Bold.08f051a1822e014b22374926f1406d01.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/800ExtraBold/Cairo_800ExtraBold.5ce7df38518378257d6df38e39db5a6e.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cairo/900Black/Cairo_900Black.5e8d1abc73e3cb2f4e4f28e8f1266810.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cinzel/400Regular/Cinzel_400Regular.1751891facafee36e80586cfed227fc1.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cinzel/500Medium/Cinzel_500Medium.18f1755ffc108cbec9ac27c7a98c0b18.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cinzel/600SemiBold/Cinzel_600SemiBold.3b46e60e610c5f493298d3815ad999d4.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cinzel/700Bold/Cinzel_700Bold.7fa8033ca19d3d9dea10e6f019712228.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cinzel/800ExtraBold/Cinzel_800ExtraBold.b12572c89966dc70008bf37a6e6cf5be.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/cinzel/900Black/Cinzel_900Black.2c9b9deb7c974178ecfc54e6425de4ff.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/100Thin/Inter_100Thin.ddbb1cd55ad509e82377bd10beed6506.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/100Thin_Italic/Inter_100Thin_Italic.1b97f7df9b976cfe530c18c09598e6f6.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/200ExtraLight/Inter_200ExtraLight.e1f33daee21eb5998b13d3e05264d9a3.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/200ExtraLight_Italic/Inter_200ExtraLight_Italic.3d0662838915a7a16d01c262735d3d29.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/300Light/Inter_300Light.d2994e3dea3856e1834395ad6cce32af.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/300Light_Italic/Inter_300Light_Italic.17f8f23a2852bfa14ce5bf590c2a0e2c.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.51b6ad87261f18b6433ec52871ddfabc.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/400Regular_Italic/Inter_400Regular_Italic.36cad9f97595b7759264b945d64502b4.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.137ab18bace28dd0bd83eb3b8ed2bc54.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/500Medium_Italic/Inter_500Medium_Italic.155406bfbfb023eb104728edfe62c0e9.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.a5f35888d2da465de352e0dcfaf33324.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/600SemiBold_Italic/Inter_600SemiBold_Italic.a349d1ac188e1a67689432f44de99849.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.6e237de4f1f413afa2fcc45c77ac343a.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/700Bold_Italic/Inter_700Bold_Italic.3398006c80026f0508aaaf4808950d56.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.6016034293c084aa0c056e83938bf1cc.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/800ExtraBold_Italic/Inter_800ExtraBold_Italic.7ca909a56537d965feef41abe58b87e0.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/900Black/Inter_900Black.bcec6eda9700a81ba92c483a2f2c02c1.ttf",
  "/coptic-khmi-web/dist2/assets/node_modules/@expo-google-fonts/inter/900Black_Italic/Inter_900Black_Italic.d5f78c24de59ce5e4bad405e10e71941.ttf",
  "/coptic-khmi-web/dist2/favicon.ico"
];

self.addEventListener('install', (event) => {
  // Cache each entry individually: a single failed asset must never fail the whole
  // install, otherwise a flaky connection keeps the old SW (and old bundle) forever.
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(PRECACHE.map((u) => cache.add(u).catch(() => undefined))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => ![VERSION, RUNTIME].includes(k) && !k.startsWith('coptic-audio') && !k.startsWith('khmi-data')).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // SPA navigation: serve the cached shell when offline or always (app-style).
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put('/coptic-khmi-web/index.html', copy));
        return res;
      }).catch(() => caches.match('/coptic-khmi-web/index.html'))
    );
    return;
  }

  if (url.origin !== self.location.origin) return; // network for sheet/audio/video

  // Same-origin static (Bible JSON, assets): cache-first with runtime fill.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit ||
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(req, copy));
        }
        return res;
      })
    )
  );
});

// Web Push (installed iOS PWA, iOS 16.4+): show server-pushed notifications.
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: event.data ? event.data.text() : '' }; }
  const title = data.title || 'Ⲭⲏⲙⲓ';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: '/coptic-khmi-web/icons/icon-192.png',
    badge: '/coptic-khmi-web/icons/icon-192.png',
    dir: 'auto',
    data: { url: data.url || '/coptic-khmi-web/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/coptic-khmi-web/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) { if ('focus' in client) return client.focus(); }
      if (self.clients.openWindow) return self.clients.openWindow(target);
      return undefined;
    })
  );
});
