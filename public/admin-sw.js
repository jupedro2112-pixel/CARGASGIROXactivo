
/**
 * Service Worker para Admin Panel - Sala de Juegos
 * Maneja notificaciones push y caché de la app
 *
 * IMPORTANTE: Incrementar CACHE_VERSION en cada deploy para forzar
 * la invalidación del caché en dispositivos con la app instalada.
 */

// ============================================
// FIREBASE CLOUD MESSAGING — handler de background del panel admin.
// Sin esto, los push al admin con la app cerrada no se mostraban (este SW
// no importaba el SDK y no había handler de background).
// ============================================
try {
    importScripts('/lib/firebase/9.1.2/firebase-app-compat.js');
    importScripts('/lib/firebase/9.1.2/firebase-messaging-compat.js');
} catch (localImportErr) {
    console.warn('[SW-Admin] Firebase SDK local no disponible, cayendo a gstatic:', localImportErr && localImportErr.message);
    importScripts('https://www.gstatic.com/firebasejs/9.1.2/firebase-app-compat.js');
    importScripts('https://www.gstatic.com/firebasejs/9.1.2/firebase-messaging-compat.js');
}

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

// Bump this version with every deploy so the admin PWA always loads fresh code.
const CACHE_VERSION = 'v83'; // v83: 👥 quiénes usan el mismo comprobante en varias apps · v82: 🔓 Soltar dice si ya no la tiene nadie o si ya está cargada (#251b) · v81: 🔗 Registro compartido entre apps — llave y tarjeta en 🏛️ Bancos — Configuración, aviso y 🔓 Soltar en la bandeja (#251, réplica #251 de AUTOREEMBOLSOSjygactivo) · v80: 🪪 CBU por DNI — hasta 3 cuentas especiales con tope diario / mensual y rotación (#246, réplica #244 de AUTOREEMBOLSOS) · v79: 🔌 CBU por DNI se prende en 🏛️ Bancos — Configuración (tarjeta 🪪 movida de COMANDOS) (#245, réplica #245 de AUTOREEMBOLSOSjygactivo) · v78: 🪪 CBU por DNI — la recorrida que el server corta muestra el motivo y no un 'Listo' (#244c, réplica #242d de AUTOREEMBOLSOSjygactivo) · v77: 🪪 CBU por DNI — tarjeta en COMANDOS, cartel '🏦 CBU ESPECIAL' + DNI en el chat, distintivo en Usuarios (réplica #242 de AUTOREEMBOLSOSjygactivo; solo con la función prendida) · v76: sección 🏆 Sorteos + botón 'Explicación del sorteo' en el chat (#243, réplica #271–#271d de BUFFALOGIROX) · v75: 🎉 bono general de carga en COMANDOS (#242, réplica #267/#268/#270 de BUFFALOGIROX) · v74: ayuda de webhooks con los campos last_touch_* (#241) · v73: correcciones de la auditoría del #240 (aviso 'SALIÓ POR', cuentas sin webhook marcadas, moneda/estado en el selector) (#240c, réplica #223c de AUTOREEMBOLSOSjygactivo) · // v72: ¿de qué CUENTA salen los retiros? (en uso / fija / la de más saldo), saldos por cuenta y botón 🏦 Elegir cuenta en cada retiro (#240, réplica #223 de AUTOREEMBOLSOSjygactivo) · // v71: unificar bonos (#237) · // v70: regalos sin bono posible → bono sin rollover (#236) · // v69: webhooks salientes — evento visita (#235) · // v68: cartel del retiro con VERIFICANDO / EN PROCESO / FALLADO, anti pago doble entre cuentas/bancos, cartel de pago con banco y cuenta (SALE POR), sacar una cuenta de la rotación (#232–#234, réplica #219–#221 de AUTOREEMBOLSOSjygactivo) // v67: botón fijo para cambiar la cuenta en uso + registro de cambios (#231) // v66: Finpro hasta 3 cuentas (USAR ESTA / pausar / editar / borrar) + '🏦 Bancos automáticos' con la 3ª llave (qué cuenta ve el cliente) + '🔁 Rotación automática de cuentas' + barra única '👁️ El cliente transfiere a…' en 🏦 Banco + botones del retiro (Pagar / Pagar nuevamente · Pagar con otro banco · Ya lo pagué por fuera) (#230, réplica #202–#216 de AUTOREEMBOLSOSjygactivo) // v65: aviso de motor "unificado" y tipo de bono del jugador en '🎟️ Tipo de bono' (manual v1.20, #228) // v64: card '🎟️ Tipo de bono' sin códigos (promocional suelto) + regalos sin carga como wager + modal Depositar usa el % de siempre (#227) // v63: card '🎟️ Tipo de bono: normal o wager' en COMANDOS + selector Bono normal / Bono wager en el modal Depositar + tipo '🎟️ Bono wager' en Transacciones (#226) // v62: sección propia '🏛️ Bancos — Configuración' debajo de COMANDOS con todo lo de bancos (CBU del cliente, bancos automáticos, hgcash, cuentas, fan-out, Finpro, movimientos) (#224) // v61: cargas automáticas por todas las cuentas o solo por la en uso + pausar cargas por cuenta (#223b) // v60: hasta 3 cuentas hgcash con cuenta ACTIVA rotable con un botón (card en Configuración + barra en 🏦 Banco), etiqueta de cuenta en movimientos/bandeja (#223) // v59: interruptor ACTIVO/APAGADO del bono por instalar la app en su card (#222) // v58: bono de 1ª carga por publicista (derivados): card en Configuración, banner 🤝 en el chat, sugerencia en Depositar, origen en Transacciones (#221) // v57: webhooks de Finpro — secreto de firma en el bloque 🟣 Finpro, URLs para el alta (secundario = entrantes, principal = callback), contadores en el diagnóstico, badge webhook/verif. en movimientos y bandeja (#220) // v55: 🏦 Bancos automáticos (hgcash / Finpro) + bloque 🟣 Finpro (credenciales, cuenta, diagnóstico, verificación manual) + badges de banco en movimientos y bandeja + COELSA/titular en el banner de retiro (#217–#219, réplica #368–#370 de AUTOGIROXcompartido) // v50: Ruleta diaria como la del gemelo PAUTANUEVAsantino — card ACTIVADA/cargas en N días/premios en filas, reinicio por usuario, aviso push al reiniciar, cards y columnas de % EXTRA aplicados/vencidos, origen de cada transacción (#206) // v49: prefijo SIN default (campo a completar) (#197b) // v48: cards 'Prefijo de los usuarios nuevos' + 'Webhooks salientes' en Configuración, prefijo precargado en las altas (#197, réplica #328/#334 de AUTOGIROXcompartido) // v47: programar desde 'Redactar notificación' + calendario con TODAS las notificaciones (avisos push, lotes a mano, plantillas automáticas) (#191) // v46: 📅 Cronograma: campañas programadas, calendario mensual, tandas, rangos de días/fechas y comparativo semanal (réplica #190 de AUTOREEMBOLSOSjygactivo) // v45: tope propio por lote (% completo hasta $X + Y% del resto) (réplica #189 de AUTOREEMBOLSOSjygactivo) // v44: el secreto hgcash de AWS ya no se acepta si hay uno en el panel (#193). v43: credenciales hgcash (token + secreto) y reenvío de avisos a otras páginas desde el panel (#192) // v42: lotes con regalo — % automático en la carga, segmento, horas de uso, fichas con RECLAMO, resumen por lote, banner ⚡ (#191) // v41: textos del bono automático en Depositar y banners (#189) // v40: premios/elegibilidad de la ruleta editables, regla del bono por instalar, sugerencia de bono en Depositar (#188) // v39: card Rollover GLOBAL de bonos + señales 🏦/🧾 en el banner multicuenta (#184) // v38: sección 🏦 Banco (bandeja en vivo, bajadas, cierre diario) + origen en Depositar (#183) // v37: card "Reembolso en vivo" en Config + categoría/filtro en Transacciones
const CACHE_NAME = 'admin-sala-' + CACHE_VERSION;

// Only pre-cache stable assets (icons rarely change).
const PRECACHE_URLS = [
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png'
];

// Main admin files that must always be fetched fresh from the network after a
// redeploy so admins never run stale admin.js code.
function isNetworkFirst(url) {
    return (
        url.includes('/adminprivado2026/') ||
        url.includes('admin.js') ||
        url.includes('admin.css') ||
        url.includes('manifest.json')
    );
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

// Instalación del Service Worker
self.addEventListener('install', (event) => {
    console.log('[SW-Admin] Instalando Service Worker', CACHE_VERSION);
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW-Admin] Pre-cacheando recursos estables');
                return cache.addAll(PRECACHE_URLS);
            })
            .catch((err) => {
                console.log('[SW-Admin] Error al pre-cachear:', err);
            })
    );
    
    self.skipWaiting();
});

// Activación del Service Worker
self.addEventListener('activate', (event) => {
    console.log('[SW-Admin] Service Worker activado', CACHE_VERSION);
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('[SW-Admin] Eliminando cache antiguo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    self.clients.claim();
});

// Interceptar fetch requests
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') {
        return;
    }

    const url = event.request.url;

    // CLOUDFLARE FIX: nunca interceptar navigation requests.
    // Igual que en firebase-messaging-sw.js: si el SW intercepta una
    // navegación y Cloudflare redirige a challenges.cloudflare.com,
    // el challenge falla porque la respuesta se sirve en el contexto URL
    // incorrecto. Dejando pasar las navegaciones, el challenge se resuelve
    // correctamente y la pantalla de "red incompatible" desaparece.
    if (event.request.mode === 'navigate') {
        console.log('[SW-Admin] Navigation request - pasando al navegador nativo:', url);
        return;
    }

    // Excluir URLs de Cloudflare y seguridad.
    if (isCloudflareOrSecurityUrl(url)) {
        console.log('[SW-Admin] URL de seguridad excluida del caché:', url);
        return;
    }

    if (url.includes('/api/') || 
        url.includes('/socket.io/')) {
        return;
    }

    if (isNetworkFirst(url)) {
        // Network-first con `cache: 'no-store'`: ignora el caché HTTP del
        // navegador para que admin.js / index.html / admin.css siempre lleguen
        // frescos del servidor tras un deploy (el caché del SW queda solo como
        // respaldo offline).
        event.respondWith(
            fetch(event.request, { cache: 'no-store' })
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        // Only cache same-origin ('basic') responses.
                        // Opaque cross-origin responses are excluded intentionally
                        // to avoid caching errors or security issues.
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, responseToCache);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    console.log('[SW-Admin] Red no disponible, buscando en caché:', url);
                    return caches.match(event.request);
                })
        );
    } else {
        // Cache-first for icons and other stable assets.
        event.respondWith(
            caches.match(event.request)
                .then((response) => {
                    if (response) {
                        return response;
                    }
                    return fetch(event.request)
                        .then((networkResponse) => {
                            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                                return networkResponse;
                            }
                            const responseToCache = networkResponse.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseToCache);
                                });
                            return networkResponse;
                        });
                })
                .catch(() => undefined)
        );
    }
});

// Notificaciones en background del panel admin (FCM SDK). Cuando el admin
// tiene la app cerrada, FCM entrega el mensaje acá y se muestra la notif.
messaging.onBackgroundMessage((payload) => {
    console.log('[SW-Admin] Notificación en background:', payload);
    const notif = (payload && payload.notification) || {};
    const webNotif = (payload && payload.webpush && payload.webpush.notification) || {};
    const data = (payload && payload.data) || {};
    const title = notif.title || webNotif.title || 'Panel Admin';
    const body = notif.body || webNotif.body || 'Tenés una notificación nueva';
    const icon = notif.icon || webNotif.icon || '/icons/icon-192x192.png';
    return self.registration.showNotification(title, {
        body: body,
        icon: icon,
        badge: '/icons/icon-192x192.png',
        tag: data.tag || 'admin-notification',
        data: data,
        vibrate: [200, 100, 200]
    });
});

// Manejar click en notificación
self.addEventListener('notificationclick', (event) => {
    console.log('[SW-Admin] Click en notificación:', event);
    
    event.notification.close();
    
    const notificationData = event.notification.data;
    let url = '/adminprivado2026/';
    
    if (notificationData && notificationData.url) {
        url = notificationData.url;
    }
    
    if (event.action === 'close') {
        return;
    }
    
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((clientList) => {
                for (const client of clientList) {
                    if (client.url.includes('/adminprivado2026/') && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow(url);
                }
            })
    );
});

// Escuchar mensajes desde la app
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    // NOTA: el handler SHOW_NOTIFICATION fue removido junto con el handler
    // 'push' manual. La app admin no postMessage-ea al SW para mostrar
    // notificaciones; usa el SDK FCM (background) o muestra UI in-app
    // (foreground). Este listener solo gestiona SKIP_WAITING.
});

console.log('[SW-Admin] Service Worker cargado', CACHE_VERSION);

