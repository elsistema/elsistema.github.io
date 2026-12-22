// "Service worker": hace que la app funcione sin internet.
// Estrategia: primero intenta descargar la versión nueva de internet;
// si no hay conexión, usa la copia guardada en el móvil.
const CACHE = "el-sistema-v37";
const ARCHIVOS = ["./", "./index.html", "./estilos.css", "./datos.js", "./logica.js", "./entrenos.js", "./calendario.js", "./figuras.js", "./cronometro.js", "./insignias.js", "./sonidos.js", "./logros.js", "./nube.js", "./pantallas.js", "./privacidad.html", "./manifest.json", "./icono-192.png", "./icono-512.png", "./fuentes/sora.woff2", "./fuentes/saira-stencil-one.woff2", "./fuentes/special-elite.woff2"];

self.addEventListener("install", function (evento) {
  evento.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", function (evento) {
  evento.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (evento) {
  // La nube (Supabase) no se guarda en el móvil: siempre tiene que ir a internet
  if (evento.request.method !== "GET" || evento.request.url.includes("supabase.co")) return;
  evento.respondWith(
    fetch(evento.request)
      .then(function (respuesta) {
        const copia = respuesta.clone();
        caches.open(CACHE).then(cache => cache.put(evento.request, copia));
        return respuesta;
      })
      .catch(() => caches.match(evento.request, { ignoreSearch: true }))
  );
});
