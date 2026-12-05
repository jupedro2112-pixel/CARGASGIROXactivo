// ============================================
// FIREBASE CLOUD MESSAGING + CACHE SERVICE WORKER
// SW único para notificaciones push Y caché PWA.
// Versión: 2.3.0
// ============================================
// ROOT CAUSE FIX: antes existían dos SWs (firebase-messaging-sw.js y
// user-sw.js) compitiendo en el mismo scope (/). Eso provocaba que el
// token FCM apuntara a un SW pero las notificaciones llegaran al otro,
// invalidando todos los envíos. Ahora este es el único SW activo.
// ============================================
// PWA WEBAPK FIX: Chrome Android exige que el SW responda (con
// event.respondWith) a la navegación hacia start_url para generar un
// WebAPK real. Si el SW ignora navigation requests (return sin llamar
// respondWith), Chrome no lo considera capaz de controlar start_url y
// sólo ofrece un acceso directo/shortcut en lugar de instalar la app
// como WebAPK. Se usa redirect:'manual' para que las redirecciones de
// Cloudflare Challenge sean seguidas por el navegador de forma nativa
// (opaqueredirect), sin que el SW actúe como proxy cross-origin.
// ============================================

// SDK Firebase self-hosted (mismo origen). Antes se importaba desde gstatic,
// pero en redes flaky ese host puede fallar y romper el SW entero. Sirviendo
// los scripts del propio dominio garantizamos que el SW siempre instale.
// Fallback a gstatic si el archivo local no estuviera disponible.
try {
  importScripts('/lib/firebase/9.1.2/firebase-app-compat.js');
  importScripts('/lib/firebase/9.1.2/firebase-messaging-compat.js');
} catch (localImportErr) {
  console.warn('[FCM-SW] No se pudo importar Firebase SDK local, cayendo a gstatic:', localImportErr && localImportErr.message);
  importScripts('https://www.gstatic.com/firebasejs/9.1.2/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/9.1.2/firebase-messaging-compat.js');
}

// ============================================
// CONFIGURACIÓN DE CACHÉ
// ============================================
const CACHE_VERSION = 'v138'; // v138: el botón Sorteos del menú ☰ ya no se ve con la función apagada (#243e) · v137: SORTEOS (menú ☰, tarjetas del inicio, ventana con 'ver lista' verificable, botón del chat; sólo con la función prendida) (#243, réplica #271–#271d de BUFFALOGIROX) · v136: último acceso por campaña — la app avisa al server cuando un jugador vuelve por un enlace de campaña (#241) · v135: línea 'Saldo promocional' (bono wager de 1girox) debajo del saldo, solo si el cliente tiene (#226) // v134: el bono por instalar la app se puede APAGAR desde el panel — sin cartel, sin reclamo, textos de Información sin la promesa (#222) // v133: Centro de avisos — 'Qué avisos querés recibir' en Mi perfil y la push del reembolso abre Reembolso (#211) // v132: HISTORIAS (botón en el header, anillo en el ingreso, visor, bono +X% reclamable, push que abre la historia) — se ven sólo con la función prendida (#210) // v131: medidor de uso de la app (activity.js, sólo con Datos IA prendido) + modelo del teléfono (#208) // v130: registro sólo con invitación (aviso en la pantalla de ingreso, se esconde Registrarse sin link de referido/publicidad) + interruptores de funciones (#208) // v129: iPhone — la app instalada arranca logueada (token de instalación en el start_url del manifest, canje ?instal=, diagnóstico) (#207) // v128: cartel del bono por instalar la app COMPACTO (una fila, sin la nota de abajo) (#206g) // v127: Ruleta diaria en el menú ☰; sin app instalada la rueda se ve igual, el giro queda bloqueado y abre la guía de instalación (#206f) // v126: ícono de la celda RULETA = rueda SVG con gajos, aro con luces y puntero (gira despacio) en vez del emoji (#206e) // v125: ganadores de la ruleta con las últimas 2 letras + últimos 3 dígitos visibles (#206d) // v124: ganadores de la ruleta con las 3 primeras letras visibles y la lista se actualiza en vivo cuando alguien gana (saldo o % EXTRA) (#206c) // v123: la rueda visual de la ruleta diaria es la del gemelo (aro con luces, gajos, puntero, cubo con logo, giro de 4 s hasta el premio) (#206b) // v122: ruleta diaria como la del gemelo — giro cada 24 h con cuenta regresiva, % EXTRA reclamable 24 h (vence en Xh), celda bloqueada con 'N cargas en D días', refresco al reiniciar desde el panel (#206) // v121: PÁGINA CASINO AQUÍ siempre visible (también en Menú cerrado) + selector 'solo casino' / 'casino + chat' + ✕ arriba a la izquierda para volver al chat (#205) // v120: todos los modales cerrables (✕ sticky, tocar afuera, Escape) con zona segura de iPhone y máx. 84% de alto; cartel del bono por instalar prolijo en mobile (#204) // v119: el menú del inicio recuerda el último modo elegido (#203) // v118: widget del casino con agarradera para agrandar/achicar + globos a todo el ancho + 'Volver al MENÚ PRINCIPAL' + 'Menú cerrado' (#202) // v117: desde la landing se entra al INICIO de la app (no al casino) sin ver el login; modo Reembolsos muestra también PÁGINA CASINO AQUÍ (#201) // v116: cartel 'Verificá tu teléfono' del inicio apagado (#200) // v115: menú del inicio con 3 modos (completo / solo reembolsos / cerrado), siempre arranca en solo reembolsos (#199) // v114: entrada por landing con recuadro usuario+clave (ir=creds, #198) // v113: registro sin prefijo por default, campo a completar (#197b) // v112: el registro precarga el prefijo de usuarios nuevos del panel (#197) // v111: #190b verifyToken no pisa el token fresco tras 'cerrar otros dispositivos' // v110: botón 🎁 en la barra + modal Regalos con código + card RECLAMAR fichas de lote (#191) // v109: 'cerrar sesión en los otros dispositivos' ya no saca al dueño (token fresco, #190) // v108: ruleta con premios editables (+% próxima carga, celda bloqueada con cargas faltantes) + regla del bono por instalar con tope (#188) // v107: nota de rollover en los avisos de reembolso en vivo y ruleta (#186) // v106: rollover xN de todos los bonos en Información del Servicio + modal ¿Qué es el rollover? (#185)
const CACHE_NAME = 'sala-juegos-fcm-' + CACHE_VERSION;

// Logs por-fetch del SW (corren en CADA request). Apagados por default;
// poner SW_DEBUG = true para diagnosticar. Los logs de install/activate quedan.
const SW_DEBUG = false;
function _slog() { if (SW_DEBUG) console.log.apply(console, arguments); }

const PRECACHE_URLS = [
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Determina si un asset (no navegación) debe usar network-first.
// NOTA: Las navigation requests (modo 'navigate') se excluyen antes de
// llegar aquí, por lo que NO es necesario listar '/' ni '/index.html'.
function isNetworkFirst(url) {
  return (
    url.includes('/app.js') ||
    url.includes('/manifest.json')
  );
}

// Módulos JS/CSS propios: stale-while-revalidate — se sirven del caché
// (rápido, igual que antes) pero se revalidan en background, así un deploy
// llega a los clientes en la SIGUIENTE carga sin bumpear CACHE_VERSION a mano
// (causa raíz de los bugs "fantasma" de código viejo cacheado).
function isStaleWhileRevalidate(url) {
  try {
    var u = new URL(url);
    if (u.origin !== self.location.origin) return false;
    // Se incluye /img/ (fondos del chat): son archivos que no cambian nunca y
    // pesan decenas de KB — servirlos del caché evita que el chat aparezca sin
    // fondo mientras cargan en una conexión lenta.
    return u.pathname.indexOf('/js/') === 0
        || u.pathname.indexOf('/css/') === 0
        || u.pathname.indexOf('/img/') === 0;
  } catch (e) {
    return false;
  }
}

// Verifica si una URL pertenece a Cloudflare u otros dominios de seguridad
// que NUNCA deben pasar por el caché del SW.
function isCloudflareOrSecurityUrl(url) {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'challenges.cloudflare.com' ||
      parsed.hostname.endsWith('.cloudflare.com') ||
      parsed.pathname.startsWith('/cdn-cgi/')
    );
  } catch (e) {
    return false;
  }
}

// ============================================
// CONFIGURACIÓN DE FIREBASE
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyAjZuVIxNY-SrnihkyNVupZ8AhXX6qxAxY",
  authDomain: "saladejuegos-673fa.firebaseapp.com",
  projectId: "saladejuegos-673fa",
  storageBucket: "saladejuegos-673fa.firebasestorage.app",
  messagingSenderId: "553123191180",
  appId: "1:553123191180:web:277eb460ef78dab8525ea9",
  measurementId: "G-3ZJRT0NCTE"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

console.log('[FCM-SW] Firebase Messaging Service Worker v4 iniciado');

// ============================================
// NOTIFICACIONES EN BACKGROUND (FCM SDK)
// ============================================
messaging.onBackgroundMessage(function(payload) {
  console.log('[FCM-SW] Notificación en background:', payload);

  const notif = payload.notification || {};
  const webNotif = (payload.webpush && payload.webpush.notification) || {};

  const title = notif.title || webNotif.title || 'Sala de Juegos';
  const body  = notif.body  || webNotif.body  || 'Tienes un mensaje del soporte';
  const icon  = notif.icon  || webNotif.icon  || '/icons/icon-192x192.png';
  const badge = notif.badge || webNotif.badge || '/icons/icon-72x72.png';
  const tag   = (payload.data && payload.data.tag) || 'chat-message';

  // Confirmación de entrega: si el envío vino con batchId+userId, avisar al
  // backend que el push llegó realmente (cubre el falso "enviado" cuando
  // FCM acepta el mensaje pero la subscription estaba muerta).
  const _data = payload.data || {};
  if (_data.batchId && _data.userId) {
    fetch('/api/notifications/confirm-delivery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batchId: _data.batchId, userId: _data.userId }),
      keepalive: true
    }).catch(function (err) {
      console.warn('[FCM-SW] confirm-delivery falló:', err && err.message);
    });
  }

  const options = {
    body,
    icon,
    badge,
    tag,
    requireInteraction: false,
    data: _data,
    actions: [
      { action: 'open',  title: 'Abrir chat' },
      { action: 'close', title: 'Cerrar'     }
    ],
    vibrate: [200, 100, 200]
  };

  return self.registration.showNotification(title, options);
});

// ============================================
// CLICK EN NOTIFICACIÓN
// ============================================
self.addEventListener('notificationclick', function(event) {
  console.log('[FCM-SW] Click en notificación:', event.action);

  event.notification.close();

  if (event.action === 'close') return;

  // #210: si la notificación trae una URL (ej. /?story=<id>), la app abierta la recibe por mensaje y abre esa historia; si no
  // hay ventana, se abre esa URL. Sin URL sigue como siempre (/).
  const _url = (event.notification && event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function(clientList) {
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            try { client.postMessage({ type: 'vip-open', url: _url }); } catch (e) {}
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(_url);
        }
      })
  );
});

// ============================================
// INSTALACIÓN
// ============================================
self.addEventListener('install', function(event) {
  console.log('[FCM-SW] Instalando', CACHE_VERSION);

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(PRECACHE_URLS);
      })
      .catch(function(err) {
        console.log('[FCM-SW] Error al pre-cachear:', err);
      })
  );

  self.skipWaiting();
});

// ============================================
// ACTIVACIÓN
// ============================================
self.addEventListener('activate', function(event) {
  console.log('[FCM-SW] Activado', CACHE_VERSION);

  // IMPORTANT: clients.claim() must be inside event.waitUntil so that
  // navigator.serviceWorker.ready only resolves AFTER the SW is actually
  // controlling the page. If claim() is called outside waitUntil, the
  // ready promise may resolve before navigator.serviceWorker.controller
  // is set, causing getToken() to fail in standalone/PWA mode because
  // FCM internally checks the controller state.
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(name) {
          if (name !== CACHE_NAME) {
            console.log('[FCM-SW] Eliminando caché antiguo:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// ============================================
// FETCH (ESTRATEGIA DE CACHÉ)
// ============================================
self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;

  const url = event.request.url;

  // PWA WEBAPK FIX: responder a navigation requests con fetch de red
  // (sin caché). Esto es imprescindible para que Chrome Android verifique
  // que el SW controla start_url y genere un WebAPK real en lugar de un
  // acceso directo. redirect:'manual' devuelve opaqueredirect para
  // redirecciones cross-origin (p. ej. Cloudflare Challenge), que Chrome
  // sigue de forma nativa sin que el SW actúe como proxy.
  if (event.request.mode === 'navigate') {
    _slog('[FCM-SW] Navigation request - respondiendo con red (sin caché):', url);
    event.respondWith(
      fetch(event.request, { redirect: 'manual' })
        .catch(function() {
          _slog('[FCM-SW] Red no disponible para navegación:', url);
          return new Response('Sin conexión - por favor verificá tu internet.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        })
    );
    return;
  }

  // Excluir URLs de Cloudflare, cdn-cgi y cualquier dominio de seguridad.
  if (isCloudflareOrSecurityUrl(url)) {
    _slog('[FCM-SW] URL de seguridad excluida del caché:', url);
    return;
  }

  // Excluir API y sockets: siempre van a red.
  if (url.includes('/api/') || url.includes('/socket.io/')) return;

  if (isStaleWhileRevalidate(url)) {
    event.respondWith(
      caches.match(event.request).then(function(cached) {
        var network = fetch(event.request).then(function(response) {
          if (response && response.status === 200 && response.type === 'basic') {
            var toCache = response.clone();
            caches.open(CACHE_NAME).then(function(cache) {
              cache.put(event.request, toCache);
            });
          }
          return response;
        }).catch(function() {
          // Sin red: si había caché ya se devolvió; si no, propagar el fallo.
          return cached;
        });
        return cached || network;
      })
    );
    return;
  }

  if (isNetworkFirst(url)) {
    // Network-first: siempre intenta red para que los deploys sean inmediatos.
    _slog('[FCM-SW] Network-first para:', url);
    event.respondWith(
      fetch(event.request)
        .then(function(response) {
          if (response && response.status === 200 && response.type === 'basic') {
            var toCache = response.clone();
            caches.open(CACHE_NAME).then(function(cache) {
              cache.put(event.request, toCache);
            });
          }
          return response;
        })
        .catch(function() {
          _slog('[FCM-SW] Red no disponible, buscando en caché:', url);
          return caches.match(event.request);
        })
    );
  } else {
    // Cache-first para assets estáticos estables (iconos, fuentes, etc.)
    event.respondWith(
      caches.match(event.request)
        .then(function(cached) {
          if (cached) {
            _slog('[FCM-SW] Cache hit para:', url);
            return cached;
          }
          _slog('[FCM-SW] Cache miss - red para:', url);
          return fetch(event.request).then(function(response) {
            if (response && response.status === 200 && response.type === 'basic') {
              var toCache = response.clone();
              caches.open(CACHE_NAME).then(function(cache) {
                cache.put(event.request, toCache);
              });
            }
            return response;
          });
        })
        .catch(function() {
          return undefined;
        })
    );
  }
});

// ============================================
// MENSAJES DESDE LA APP
// ============================================
self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
