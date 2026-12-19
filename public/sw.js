// Service worker de CeutaPlay: permite instalar la web como app y abrirla
// sin conexión (con los datos guardados la última vez).
//
// · Archivos de la web (html, css, js, imágenes): primero la red; si no hay
//   conexión, la copia guardada.
// · Datos (Supabase), previsión del viento y mapas: siempre de la red; nunca
//   se guardan aquí.
// Sube VERSION cuando cambie la lista de archivos.

const VERSION = "ceutaplay-v8";
const ARCHIVOS = [
    "./", "index.html", "reservas.html", "comunidad.html", "perfil.html", "mapa.html", "login.html",
    "registro.html", "gestor.html", "admin.html", "como-funciona.html", "legal.html", "pitch.html",
    "css/styles.css", "css/pitch.css", "manifest.webmanifest",
    "js/tema.js", "js/i18n.js", "js/config.js", "js/data.js", "js/store.js", "js/nav.js", "js/auth.js",
    "js/avisos.js", "js/viento.js", "js/booking-storage.js", "js/main.js", "js/subastas.js", "js/portada.js",
    "js/reservas.js", "js/opiniones.js", "js/perfil.js", "js/comunidad.js", "js/comunidad-comun.js",
    "js/gestor.js", "js/admin.js", "js/mapa.js", "js/login.js", "js/plan-financiero.js", "js/pitch.js",
    "img/app/icono-192.png", "img/app/icono-512.png",
    "img/marca/logo.png", "img/marca/logo-claro.png", "img/marca/favicon.png", "img/marca/ceuta-portada.webp", "img/marca/ceuta-cierre.webp",
    "img/pitch/onda.webp", "img/pitch/papel.webp", "img/pitch/pelota-pista.webp", "img/pitch/movil.webp", "img/pitch/logo-pegatina.webp",
    "img/pitch/qr-web.svg", "img/pitch/web-portada.webp", "img/pitch/web-instalaciones.webp", "img/pitch/web-subastas.webp", "img/pitch/web-mapa.webp",
];

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(VERSION)
        .then((cache) => Promise.allSettled(ARCHIVOS.map((a) => cache.add(a))))
        .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(caches.keys()
        .then((claves) => Promise.all(claves.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
        .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
    const peticion = event.request;
    const url = new URL(peticion.url);
    // solo GET de esta misma web (los datos de Supabase y la previsión, siempre de la red)
    if (peticion.method !== "GET" || url.origin !== self.location.origin) return;

    // Primero la red (así siempre se ve la última versión publicada); sin
    // conexión, lo guardado la última vez. "no-cache" obliga a preguntar al
    // servidor aunque el navegador tenga una copia reciente (GitHub Pages la
    // da por buena 10 minutos), para que un despliegue se vea al recargar.
    const red = peticion.mode === "navigate"
        ? fetch(peticion.url, { cache: "no-cache", credentials: "same-origin" })
        : fetch(peticion, { cache: "no-cache" });
    event.respondWith(caches.open(VERSION).then((cache) => red
        .then((respuesta) => {
            if (respuesta.ok) cache.put(peticion, respuesta.clone());
            return respuesta;
        })
        .catch(async () => (await cache.match(peticion, { ignoreSearch: peticion.mode === "navigate" })) ||
            (peticion.mode === "navigate" ? cache.match("index.html") : Response.error()))));
});
