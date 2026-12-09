const CACHE_NAME = "escala-motoristas-v4"; // mude o número a cada atualização

const FILES_TO_CACHE = [
  "./", "./index.html", "./admin.html", "./jogo.html", "./style.css",
  "./escala.js", "./script.js", "./admin.js",
  "./manifest.json", "./carreta.png", "./icon-192.png", "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES_TO_CACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  // Não intercepta chamadas externas (Apps Script)
  if (new URL(event.request.url).origin !== self.location.origin) return;

  // Rede primeiro, cache se estiver offline
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copia = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, copia));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
