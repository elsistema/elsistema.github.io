// "Service worker": hace que la app funcione sin internet.
// Estrategia: primero intenta descargar la versión nueva de internet;
// si no hay conexión, usa la copia guardada en el móvil.
const CACHE = "el-sistema-v41";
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

// ----- Avisos al móvil (los manda Supabase; aquí solo se enseñan) -----
self.addEventListener("push", function (evento) {
  let aviso = { titulo: "Vencex", texto: "Tu misión de hoy te espera.", etiqueta: "vencex" };
  try { aviso = Object.assign(aviso, evento.data.json()); } catch (e) { /* aviso sin datos: se usa el de por defecto */ }
  evento.waitUntil(self.registration.showNotification(aviso.titulo, {
    body: aviso.texto,
    tag: aviso.etiqueta,
    icon: "icono-192.png",
    badge: "icono-192.png",
    data: { url: "./" }
  }));
});

// Al tocar el aviso: abre la app (o la trae al frente si ya estaba abierta)
self.addEventListener("notificationclick", function (evento) {
  evento.notification.close();
  evento.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (ventanas) {
    for (const v of ventanas) {
      if ("focus" in v) return v.focus();
    }
    return self.clients.openWindow("./");
  }));
});
