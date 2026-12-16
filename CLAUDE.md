# CLAUDE.md — Contexto del proyecto VIPCARGASANTINO

> ⚠️ **LEER PRIMERO (continuidad entre sesiones).** El owner trabaja en **Tails sin
> almacenamiento persistente**: al reiniciar la PC se borra TODO lo local y vuelve a
> clonar este repo desde GitHub. Por eso el contexto vive ACÁ (en el repo), no en la
> memoria local del asistente.
>
> **REGLA PERMANENTE (los 3 docs vivos):** tras cada cambio significativo (feature,
> fix importante, decisión de diseño) mantené actualizados:
>   1. `WORKLOG.md` — QUÉ se hizo y por qué (diario de sesiones, entrada numerada).
>   2. `docs/ARCHITECTURE.md` — CÓMO funciona (si el cambio altera un flujo, modelo,
>      endpoint o agrega una trampa nueva, reflejalo ahí; corregí lo que quede stale).
>   3. `CLAUDE.md` (este archivo) — solo si cambió algo del CONTEXTO de arranque
>      (estructura, gotchas de primer nivel, reglas de trabajo).
> Commiteá y pusheá a GitHub para que la próxima sesión pueda seguir donde se dejó.
> Esta regla aplica siempre, sin que el owner tenga que pedirlo cada vez. El objetivo:
> que una sesión nueva en Tails sepa TODO leyendo estos docs, sin re-analizar el repo.
>
> Al iniciar una sesión nueva: leé `WORKLOG.md` (estado actual) y `docs/ARCHITECTURE.md`
> (mapa completo de modelos, flujos, front y trampas — actualizado 2026-07-09 tras una
> lectura de punta a punta del repo). Antes de modificar un flujo central, leé además
> el código puntual del área. El código es la verdad; los docs son el mapa.

---

## Qué es

Backend de una **sala de juegos** (mercado argentino) que opera como wrapper sobre la
plataforma externa **1girox** (Partner API REST/JSON; panel en `admin.1girox.com`).
Capta usuarios, los crea en la plataforma por API, gestiona cargas/retiros vía CBU,
reembolsos, ruleta, fueguito, referidos y campañas/publicistas. UX en PWA con
notificaciones push (FCM).

> **Migración 2026-07-31:** antes el wrapper era sobre **JUGAYGANA**
> (`admin.agentesadmin.bet`). Los 4 clientes viejos (`jugaygana.js`,
> `jugaygana-movements.js`, `src/services/jugayganaService.js`,
> `jugayganaPublisherSessions.js`) + `referralRevenueService.js` y
> `jugayganaUserLinkService.js` **siguen en el repo pero YA NADIE los importa**: se
> conservan sólo para poder revertir. No agregarles features ni tomarlos de referencia.

**Stack:** Node 20 · Express · MongoDB (Atlas) · Mongoose · Socket.IO (+ Redis adapter
para multi-instancia en AWS EB) · Firebase Admin (FCM) · AWS SNS (SMS OTP).
Deploy: AWS Elastic Beanstalk. Dominio público: vipcargas.com. Git user: jupedro2112-pixel.

## Estructura

- `server.js` (~15.7k líneas) — entry point. ~180 rutas, authMiddleware inline (~L2477),
  Socket.IO (~L7325), motores cron por setInterval (~L14100+), bootstrap async con SSM
  (final del archivo). Comentario dice "en migración" pero en la práctica sigue
  creciendo acá. (Los números de línea derivan con cada cambio — usar grep.)
- `config/database.js` — el `connectDB` que server.js realmente usa (TTL de mensajes,
  proxy a /src/models). **OJO: hay DOS connectDB** (este y `src/models/index.js`); el
  segundo NO se usa desde server.js. No tocar schemas en config/database.js (sólo
  define ExternalUser y UserActivity; el resto es proxy a /src/models).
- `src/services/hgcashService.js` y `src/services/finproService.js` — los DOS bancos con API
  (hgcash y **Finpro**, #217–#219, réplica de #368–#370 de AUTOGIROXcompartido). Comparten el
  pipeline de matcheo/auto-carga de server.js (`hgcashMatch*`, `hgcashAutoCarga`, bandeja y
  cierre del #183); `Config['bankProvider']` elige por cuál salen los retiros y la sección
  "🏦 Bancos automáticos" del panel por cuál(es) entran las cargas.
- `src/services/giroxService.js` — **cliente ÚNICO de la Partner API** (altas, saldo,
  cargas, retiros, bonos, cambio de clave y login único/SSO).
- `src/services/giroxUserLinkService.js` — resuelve y cachea `User.giroxUserId`.
- `src/services/giroxPublisherKeys.js` — alta de jugadores con la API key del publicista.
- `src/utils/periodRanges.js` — rangos de fecha (ayer / semana / mes) en hora argentina.
- `src/services/dniCbu.js` + bloque `#242 CBU POR DNI` de `server.js` — 🪪 CBU por DNI (WORKLOG #244, réplica del #242 de
  AUTOREEMBOLSOSjygactivo; llave `dniCbu`, APAGADA de fábrica). Detalle en `docs/ARCHITECTURE.md` §10.6.
- `jugaygana*.js` + `referralRevenueService.js` + `jugayganaUserLinkService.js` —
  **muertos**, sin consumidores. Ver la nota de migración arriba.
- `src/models/` — schemas Mongoose canónicos (fuente de verdad). Banco: BankMovement,
  BankSweep (bajadas), DailyClose (cierre), CashierSnapshot (saldo cajero 1girox — hoy
  vacío, la API no lo informa).
- `src/services/` — lógica (referidos, notificaciones, otp, metaCapi, fbAds, hgcash,
  comprobantes IA, analítica publicistas…).
- `public/` — PWA del cliente (namespace global `window.VIP`, SW único
  `firebase-messaging-sw.js`). `public/adminprivado2026/` — panel admin (~12k líneas
  de admin.js, cookie httpOnly, SW propio `admin-sw.js` con scope /adminprivado2026/).

## Cosas que NO hay que romper (gotchas)

- **Cuentas hgcash (#192 → #223):** hasta 3 cuentas cargadas desde el panel (cifradas en
  `Config['hgcashAccounts']` con clave derivada de JWT_SECRET; panel > SSM) y UNA activa que se rota
  con el botón "USAR ESTA" (sección **🏛️ Bancos — Configuración** del panel (#224, debajo de Comandos; solo admin)
  o la barra de 🏦 Banco; la pueden tocar
  admin/depositor/withdrawer). La activa paga y es lo que ve el cliente (al activar se reescribe
  `Config['cbu']`); **las cargas entran por TODAS** (el webhook acepta cualquiera de los secretos y
  etiqueta `BankMovement.accountKey`) salvo que el panel diga "solo la en uso" o pause una cuenta
  (`incomingMode` / `incomingEnabled` → `_hgAccountReceives`; lo pausado queda en la bandeja, no se
  carga solo — todo matcheo automático nuevo tiene que respetar `_hgMovementAutoOff(m)`). Un pago recuerda su cuenta (`hgAccountKey`): toda consulta
  nueva a hgcash sobre un pago/bajada existente tiene que pasar `_hgTokenFor(x.hgAccountKey)`, y
  todo flujo nuevo que pague tiene que guardar `hgAccountKey: _hgActiveKey`. No volver a leer
  `process.env.HGCASH_API_TOKEN` directo: usar `hgcashPay.getToken()` / `_hgcashWebhookSecretEntries()`. **Reenvío a otras
  páginas:** también desde el panel (`Config['hgcashFanout']`, hasta 5 URLs; sin config vale
  `HGCASH_FANOUT_URL`). Un aviso ya reenviado (`X-Forwarded-By`) no se vuelve a reenviar.
- **Finpro (#217–#220), segundo banco con API paralelo a hgcash:** mismo pipeline. **Entrantes =
  WEBHOOK primero (#220), comprobante como respaldo:** `POST /api/finpro/webhook` (secundario,
  firmado HMAC-SHA256 de `timestamp.rawBody` — hace falta `req.rawBody`, que ya deja el
  `express.json({ verify })` global: no cambiar el parser) → dedupe por `fp:<notification_id>` y por
  COELSA → titular del pagador por `accounts/information` (cache 24 h) → `_finproIngestIncoming(n,
  'webhook')` → `hgcashMatchFromMovement`. La MISMA URL recibe entrantes y salientes (Finpro pide
  dos URLs: darle esta en las dos) y un Cliente API puede tener VARIOS CVUs (`finpro.ourCvus()`:
  principal + "Otros CVUs" del panel / `FINPRO_EXTRA_CVUS` — no asumir uno solo). Sin el alta del
  webhook Finpro no manda nada (la transferencia queda en su portal); sin secreto en prod el webhook se rechaza (503) y la carga
  nace del COMPROBANTE → `transfers/verify/incoming` (coelsa → monto+fecha) → `_finproIngestIncoming`
  (BankMovement `provider:'finpro'`) → `hgcashAutoCarga` (candados, bonos pendientes y vínculos del
  #183 de siempre: "toda carga del banco deja el vínculo en las dos direcciones" aplica a Finpro
  igual). `not_found_yet` se re-consulta cada 2 min hasta 90 min (`_finproReverifyTick`);
  `ambiguous`/confianza media NO carga. Ni webhook ni verify informan reversiones → no hay débito
  automático. **Secreto de firma:** panel (el de cada cuenta de `Config['finproAccounts']`) > SSM
  `FINPRO_WEBHOOK_SECRET`, vía `_fpWebhookSecretEntries()` (#230: el de CADA cuenta del panel + el de SSM). El callback de retiros
  (`/api/finpro/callback`, webhook principal) con firma válida decide desde el payload; sin ella
  sigue confirmando por consulta — nunca plata por un body sin firma. Test: `node
  scripts/test-finpro-webhook.js`.
  **Retiros:** un pago = UN `process_id` (`PendingPayout.fpProcessId`): se reusa solo si el lote fue
  aceptado (`fpAccepted`); tras un timeout NO se reenvía (el poll pregunta); transferencias del mismo
  CVU de a UNA (`finpro.withCvuLock`, error 2454); `transaction_id` ≤ 11 chars. El comprobante del
  pago es el `coelsa_id` (`fpCoelsaId`); no hay PDF. **Token 1 h** solo para `accounts/information`;
  el resto va con `X-API-Key`/`X-API-Secret`. **La URL default es la de DESARROLLO**
  (`mw-dev.finpro.com.ar`): la de producción se carga en el panel (aviso rojo). Credenciales +
  bankId/cuenta/CVU/URL: panel (`Config['finproAccounts']` desde el #230 — antes `Config['finproCredentials']` —, cifrado con `_credEncrypt`) > SSM
  (`FINPRO_*`). Arranca APAGADO para cargas y hgcash sigue pagando los retiros hasta que el owner lo
  cambie en "🏦 Bancos automáticos". Un cambio en `hgcashAutoCarga`/`hgcashMatch*` afecta a los DOS bancos.
- **Dos bancos con API, hasta 3 cuentas cada uno (#230, réplica #202–#216 de AUTOREEMBOLSOSjygactivo):** tres llaves en
  **🏛️ Bancos — Configuración → 🏦 Bancos automáticos**: por dónde ENTRAN las cargas (`hgcash.enabled` / `Config['finpro'].enabled`), por
  dónde SALEN los retiros (`getBankProvider()`) y qué cuenta VE el cliente (`getBankShown()`: solo ese banco reescribe `Config['cbu']`, y al
  reescribirlo NO se hereda nada de la cuenta anterior). Las cuentas Finpro viven en `Config['finproAccounts']` (cifradas, panel > SSM; lo
  de `Config['finproCredentials']` se migró solo a `f1` y ya NO se lee — no volver a escribirlo) y funcionan como las de hgcash: una EN USO,
  las otras de respaldo. **Reglas:** un pago existente se consulta con **`_fpCtxFor(p.fpAccountKey)`**, nunca con la cuenta en uso ni con
  `finpro.*` sin `ctx`; todo flujo nuevo que pague por Finpro guarda `fpAccountKey`; `_hgMovementAutoOff(m)` cubre los dos bancos (único
  punto de "no se carga solo"); un `BankMovement` sin `provider` es de hgcash; **nunca se reenvía un lote de Finpro sin respuesta** (se
  consulta con `_finproSyncPayout`); rechazo definitivo = no-red, http<500 y (4xx salvo 408/429, o código de error); un `ERROR` tardío solo
  actúa sobre pagos `paying`; reintento por el otro banco con intento anterior dudoso → 409 `needsConfirm` / `confirmOtherBank`; un texto
  nuevo sobre una carga usa `_bankLabel(m.provider)`. No usar `finpro.isReadyForPayouts()/isReadyForIncoming()/fromCvu()` para decidir:
  usar `_fpReadyPayouts(a)`, `_fpReceivingAccounts()`, `_fpActiveAccount()`. **Rotación automática** (`Config['bankRotation']`,
  `_bankRotationTick` cada 2 min): todo apagado por defecto, candado `Config['bankRotationLock']` (5 min), usa `_hgActivateAccount` /
  `_fpActivateAccount` (los mismos de USAR ESTA); el tope del mes no da vueltas. Las credenciales NO van en el repo.
  Tests: `node scripts/test-finpro-accounts.js`, `node scripts/test-bank-rotation.js`, `node scripts/test-finpro-webhook.js`.
- **Pagos de retiros: candado anti pago doble (#232, réplica #219 de AUTOREEMBOLSOSjygactivo; incidente 2026-11-20 de $2,4M en aquel
  proyecto):** la idempotencia del banco solo vale dentro de UNA cuenta. Todo camino que mande un retiro llama a `_payoutResendGuard(...)`
  antes de reclamarlo, `_payoutNoteSend(...)` justo antes del POST al banco y `_payoutNoteResult(...)` con la respuesta. En hgcash el token
  va EXPLÍCITO (`createCashOut({ token })`, cuenta fijada al empezar el pedido), nunca el global de "la cuenta en uso". No aflojar la espera
  de 2 minutos ni dar por "rechazado" un envío sin respuesta clara. Test: `node scripts/test-payout-guard.js`.
- **De qué cuenta sale un retiro (#240, réplica #223 de AUTOREEMBOLSOSjygactivo):** lo decide `_payoutPickSource` (elegida para ese
  retiro > `Config['payoutSource']`: en uso / fija / la de más saldo) y queda en `req._paySrc`; los dos caminos de pago usan ESA cuenta,
  no "la que está en uso", y nunca saltan solos a otra. Un token de hgcash puede ver varias cuentas: la de un perfil la resuelve
  `_hgPickApiAccount` (fijada a mano > CBU > titular); nunca volver a tomar "la primera de la lista". Todo envío pasa la cuenta REAL
  del banco a `_payoutNoteSend` / `_payoutResendGuard` (`lastSendAccountId`, #240c); un pago nunca usa "la cuenta del último
  movimiento" como respaldo. Detalle en `docs/ARCHITECTURE.md` ("De qué cuenta sale cada retiro"). Test: `node scripts/test-payout-source.js`.
- **Salientes del banco SIEMPRE vinculados (#233):** una salida que el banco informa sin vínculo a un retiro o bajada (`outKind:'unknown'`)
  dispara `_alertUnknownOutbound` (Telegram + "POSIBLE PAGO DOBLE" en el chat). Todo flujo nuevo que saque plata del banco tiene que mandar
  su `externalID` / dejar `payoutId` o `sweepId`, o va a alertar en falso. Un pago confirmado por Finpro manda `maybeSendFinproReceipt`
  (comprobante en texto con COELSA, `/sys_payout_receipt_finpro`).
- **Retiro "VERIFICANDO" (#234):** un envío a hgcash sin respuesta clara deja el retiro `failed` + `hgSendUnknown` + `verifyUntil` (3 min):
  el pago pudo haber salido. Toda ruta que pague, marque pagado, rechace o descarte un `PendingPayout` llama a `_payoutVerifyBlock(payout)`
  primero. El cartel del chat (`?status=chat`) muestra también EN PROCESO y FALLADO: no volver a esconderlos.
- **JWT_SECRET y otros secrets** se cargan desde AWS SSM en el bootstrap async, NO al
  `require()`. Por eso hay lazy getters en `src/middlewares/auth.js` y rutas.
- **IDEMPOTENCIA POR `reference` (lo más importante de la plataforma nueva).** Cargas,
  retiros y bonos llevan una `reference` única por operación. Reintentar con la MISMA
  no duplica (la API devuelve `duplicate:true`). Se rompe plata en las dos direcciones:
  si dos operaciones DISTINTAS comparten reference, la segunda **no se acredita** (el
  cliente transfiere y no recibe fichas); si la reference **cambia** entre reintentos
  del mismo pago, se paga **dos veces**. Por eso cada flujo la deriva de una llave que
  ya es única y estable (id de Transaction, periodKey del reembolso, movimiento
  bancario, id del giro/payout). Ver la tabla de prefijos `vip-*` en ARCHITECTURE §.
- **Rate limit: 60 req/min** en la Partner API. Hay un limitador local (`GIROX_MAX_RPM`,
  default 55) pero es **por proceso** → con N instancias en EB el techo real es N×55 y
  el 429 sigue siendo posible (se reintenta respetando `Retry-After`).
- **Rollover ACTIVO en la plataforma:** el jugador puede tener saldo que NO puede
  retirar. Validar retiros contra `wagering.available`, **nunca** contra `balance`.
- **El netwin sale de la Partner API** (`GET /players/{username}/stats`, v1.8), por
  username y con la misma API key. ⚠️ `netwin` POSITIVO = el jugador PERDIÓ (es la base
  del reembolso); negativo = ganó. Máximo 92 días por consulta, y el rango se evalúa
  en hora argentina del lado de la plataforma. Para varios jugadores está el batch
  (`POST /players/stats/batch`, hasta 100) — es lo que hace viable el cálculo de
  comisiones de referidos sin comerse el límite de 60 req/min.
- **Reembolsos por RANGO** (Bronce 3% / Plata 6% / Oro 10%), según lo perdido EN EL
  PERÍODO que se reclama — no un acumulado. Ver `src/utils/refundTiers.js`. Desde
  2026-09-11 la base del período es `casinoNetwin − bonus.granted` y se descuenta
  lo ya cobrado como reembolso en vivo.
- **REEMBOLSO EN VIVO acumulativo (2026-09-11):** espec en
  `docs/ESPEC-REEMBOLSO-1GIROX.md` (leerla antes de tocar reembolsos). Fórmula pura
  en `src/utils/cashbackFormula.js` + test `scripts/test-cashback-formula.js`
  (correrlo tras cualquier cambio); motor `_cashbackStateToday` en server.js; modelo
  `CashbackClaim`; reference `vip-cbk-<userId>-<día>-<seq>`. La base descuenta
  TODO lo regalado (incluidos los reembolsos ya cobrados) → todo regalo nuevo tiene
  que quedar en Transaction con tipo de regalo o en `deposit.bonus`. Config en el
  panel (`Config['instantCashback']`, default apagado).
- **Regalos = BONO 0 "regalo directo" (2026-09-07, Partner API v1.10+/manual v1.15 en
  `docs/`):** `creditUserBalance` sin `multiplier` va por `POST /players/{u}/bonus`
  con `multiplier: 0` → disponible/retirable al instante, SIN reclamo, NO pisa el bono
  en curso, y en el panel de 1girox figura como **Bono** (antes iba por `/deposit` y
  reembolsos/ruleta/rakeback/VIP/referidos salían como "Carga"). Fallback automático
  a depósito libre con la MISMA reference si el bono suelto está apagado, 0 no está
  permitido o el monto sale de `fixed_min/fixed_max`. Kill switch `GIROX_GIFT_AS_BONUS=0`.
  **#237:** jugador con bono activo ⇒ el regalo se UNIFICA con el bono anterior (bono nuevo = resto viejo + regalo; `result.mergedOld`).
  Nunca usar `result.mergedTotal` como monto del regalo en la contabilidad local: el regalo es el monto pedido.
  **#236:** con rollover >0, si el regalo no puede salir como bono con rollover (jugador con bono activo, etc.) va como BONO SIN rollover
  (default) y no como depósito; se elige en la card de Rollover global (`fallback`). Un regalo nuevo guarda `..._giftMeta(result)`.
  Un `multiplier` EXPLÍCITO (>0) sí usa `/bonus` con rollover: puede quedar "a reclamar"
  (`girox.claimPendingBonus()`) y PISA un bono activo. El **fueguito** con rollover >0
  va por `/bonus` con ese multiplier (`_creditFireReward`) salvo que el jugador ya
  tenga bono activo → cae al depósito con `multiplier` de antes. **La ruleta escribe
  `Transaction type:'roulette'`**; tipo de Transaction nuevo ⇒ etiqueta + filtro +
  case del resumen en el panel (§6 de ARCHITECTURE). La devolución de retiro
  rechazado sigue como depósito (no es regalo).
- **ROLLOVER GLOBAL de bonos (2026-09-16):** espec en
  `docs/ESPEC-ROLLOVER-GLOBAL-Y-MULTICUENTA-TITULAR.md`. Se aplica en el CLIENTE
  (`giroxService`: `creditGift`, `creditUserBalance` con multiplier, `bonus_multiplier`
  de `depositToUser`) con un resolver inyectado desde server.js; default ENCENDIDO x3
  (decisión del owner 2026-09-16: TODO con x3; x3 habilitado en la cuenta). Un bono
  nuevo no resuelve el
  rollover a mano; solo referidos y devoluciones pasan `ignoreGlobalRollover:true`.
  Test en frío: `node scripts/test-rollover-multicuenta.js`. La misma espec (§B)
  cruza el TITULAR del comprobante (`Comprobante.originHolderKey`) contra otras
  cuentas: avisa, no bloquea.
- **Ruleta diaria y bono por instalar (2026-09-18, réplica del gemelo PAUTANUEVAsantino
  2026-10-21 #206):** los premios de la ruleta (tipo dinero/bonificación %, valor, rollover,
  peso) y la elegibilidad (`enabled`, `requireDeposits` cargas en los últimos `depositDays`
  días, `requireAppInstalled`) viven en `Config['dailyRoulette']`; giro cada 24 h; el % EXTRA
  vence a las 24 h; todo bono aplicado dentro de una carga deja su Transaction 'bonus' propia
  con `metadata.appliedOnDeposit:true` (`_recordAppliedBonusTx`; excluida de la base del
  reembolso en vivo). La regla
  del bono por instalar (% hasta un tope + % del excedente) en `Config['installBonus']`.
  **#222:** `Config['installBonus'].enabled` apaga el bono por instalar (sin cartel/reclamo/`/sys_install_app`;
  los 'pending' ya reclamados se cobran igual) — todo texto nuevo que lo prometa tiene que mirar ese flag.
  No hardcodear "100%", "$5.000" ni "10 cargas": salen de la config y de las variables
  `{pct} {tope} {excedente} {regla}` de `/sys_install_bonus`. Un premio "%" de la
  ruleta y el bono de instalación los APLICA EL SERVER solo en la carga (hgcash y
  manual, pisando el bono del agente si hay pendientes; nunca en multicuenta) vía
  `_pendingBonusFor` + `_settlePendingBonuses`. Un flujo de carga nuevo tiene que
  pasar por ahí. **Lotes con regalo (#191, 2026-10-07):** si no hubo bono pendiente ni
  bonus del agente, la carga (manual y hgcash) suma el % AUTOMÁTICO de un lote vigente
  (`claimAutoPromoPercent` → bonus de la MISMA operación con tope `_loteBonusAmount` →
  `settle`/`revert`). Una carga = como mucho UN bono automático. Las fichas de un lote
  por tiempo se acreditan recién cuando el cliente toca 🎁 RECLAMAR (`/api/gift/claim`).
- **BONO WAGER / saldo promocional (#226→#227, 2026-11-13):** se da SIEMPRE con el **promocional suelto**
  `girox.creditPromo` (`POST /players/{u}/promo`, probado en vivo: da wager real con el motor "clásico" y "unificado", idempotente por
  reference). ⚠️ **NUNCA mandar `wager_percent` / `wager_amount` adentro del depósito:** con el motor "unificado" 1girox los convierte en
  BONO REAL sin rollover (retirable). Config `Config['bonusKind']` (COMANDOS → "🎟️ Tipo de bono", default TODO normal y apagado, sin
  códigos), lógica pura en `src/utils/bonusKind.js` + test `node scripts/test-bonus-kind.js` (correrlo tras tocar cargas/bonos). **Carga
  nueva** ⇒ repetir el patrón `_wagerPlanFor` → depósito con el bono NORMAL adjunto → `_wagerAfterDeposit` (promocional aparte con
  reference estable `vip-depwager-*` / `vip-hgw-*`; respaldo normal `vip-depbonus-*` / `vip-hgb-*` solo ante rechazo 4xx) →
  `_settlePendingBonuses` con `ctx.kinds` (solo lo entregado) y `ctx.wager [{kind, amount}]`. **Regalo nuevo sin carga** ⇒ pasar
  `giftFlow` a `creditGift`/`creditUserBalance`, sumar el flujo a `bonusKind.GIFT_FLOWS` y usar `_giftNote(r)` en vez de
  `_rolloverNoteText` en su mensaje (referidos y devoluciones de retiro NO llevan `giftFlow`). En una carga el promocional va como
  Transaction `'wager_bonus'` + `deposit.metadata.wagerBonus`, NUNCA en `deposit.bonus`; un regalo dado como wager conserva su tipo con
  `metadata.creditedAs:'wager'`. Al aprobar un retiro, 1girox le borra al jugador el saldo promocional. Mensajes: `/sys_wager_bonus`,
  `/sys_wager_gift_note`. Manual vigente: `docs/PARTNER-APIv1.20.pdf` (§2.8.1 motor unificado, §2.9.1 `/promo`). El sitio está en motor
  **"clásico"** (decisión del owner 2026-11-13): si vuelve a "unificado", el tipo de los bonos NORMALES adjuntos a la carga lo decide
  1girox según el agente (`player.bonus_mode`) y el panel lo avisa en la card.
- **Bono de 1ª carga por PUBLICISTA (#221, 2026-11-03):** regla pct/tope/excedente POR CAMPAÑA en
  `Config['publisherFirstBonus']` (card "🤝" de Configuración), resuelta AL VUELO por
  `_publisherFirstBonusRuleFor` (campaña + creado desde el panel + fecha de alta + sin cargas previas)
  — no hay estado pending. Entra como parte `publisher` de `_pendingBonusFor` y EXCLUYE al bono por
  instalar en esa carga; `_settlePendingBonuses` recibe `ctx.parts` y solo marca usado lo que entró.
  Nada hardcodeado (kommo1/50%/$20k/20%/fecha salen del panel).
- **Bono general de carga (#242, réplica #267/#268/#270 de BUFFALOGIROX):** `Config['generalDepositBonus']` (COMANDOS, con fecha de fin
  obligatoria, se apaga sola) entra al FINAL de `_pendingBonusFor` como `kind:'general'` y **reemplaza** a los demás si es mayor
  (`out.generalOnly`, `out.mult`); `_settlePendingBonuses` corta ahí y no consume nada más. Una fuente nueva de % en la carga se suma ANTES
  de ese bloque. En la carga manual, un efecto nuevo de "la carga salió con bono" (como marcar una promo usada) tiene que saltearse con
  `_autoBonus && _pend.generalOnly`, y lo que decida el bono usa `_pendUse` (no `_pend`). El monto respeta `bonus.fixed_min/max` de 1girox y
  sale siempre como bono NORMAL (no es flujo de `bonusKind`). Un llamador que NO vaya a reservar el lote pasa `{ loteEligible:false }` a
  `_pendingBonusFor` (#242b). Apagar el bono (POST con `enabled` ≠ true) nunca valida contra la plataforma. Test: `node scripts/test-general-bonus.js`.
- **Sorteos (#243, réplica #271–#271d de BUFFALOGIROX; el código conserva la numeración `#271x` de allá):** interruptor
  `featureFlags.sorteos` (apagado de fábrica) + `Config['sorteos'].enabled` (también apagado). Todo el server vive en UN bloque
  (`// ===== #271 SORTEOS` … `// ===== fin #271 SORTEOS =====`) que `scripts/test-sorteos-server.js` corta por esas marcas: ruta/cron nuevo
  de sorteos va adentro y respeta `_sorteoGate` / `_sorteosOn()`; un ayudante general que el bloque necesite va AFUERA (el test lo simula),
  como `_isGeneralAdminReq`, `_sendUserSystemMessage`, `_ourHolderNames` / `_isOurHolder`. Premios en plata SOLO por
  `POST /api/admin/sorteos/:key/pay` (rol `admin`) → `girox.creditGift` con `sorteosRules.prizeRef` (reference fija `vip-srt-…`), rollover
  PROPIO (`payout.rolloverX`, `ignoreGlobalRollover`), SIN `giftFlow` (nunca como wager) y en pasos: `credited` → Transaction id
  `srt-<ref>` → `paid` condicional (un reintento con `credited` no vuelve a llamar a 1girox; nunca marcar pagado sin su Transaction). El
  registro `Config['sorteodraws']` se escribe POR CAMPO y sin upsert, nunca el objeto entero. Todo sorteo es huella (congela la lista) →
  semilla con tiempos fijos (`commitBlock` / `revealBlock`, sin "adelantar"); la semilla nunca sale antes de revelar; la mezcla del EXTRA
  nunca arranca de sha256(semilla). Detalle en `docs/ARCHITECTURE.md` §10.5. Tests: `node scripts/test-sorteos-{rules,server,front}.js`.
- **CBU por DNI (#244, réplica del #242 de AUTOREEMBOLSOSjygactivo — el código conserva la numeración `#242` de allá; APAGADO de
  fábrica, llave `dniCbu` + `Config['dniCbu']`):** todo lugar NUEVO que le muestre o le valide el CBU
  a un cliente pasa por la función central `_cbuForUser(userId)` (nunca `getConfig('cbu')` directo). El especial vive solo en
  `Config['dniCbu']`: no sumarlo a `Config['cbu']`, a la rotación ni a las cuentas de un banco (es una cuenta SIN carga automática).
  `User.dni` guarda SIEMPRE el DNI (nunca CUIT/CUIL), sale solo de `dniCbu.dniFromIdDoc` sobre un campo de ORIGEN, jerarquía manual >
  banco > comprobante, sin pisar. **Defensas que no se aflojan sin el owner:** el banco enseña solo con la carga AUTOMÁTICA de una
  entrante (`LINK_SOURCES` / `LINK_STATES`; nunca lo asignado a mano ni un saliente); el comprobante solo si el DESTINO leído es una
  cuenta nuestra, el origen / ordenante no somos nosotros y la lista de documentos propios se pudo leer (`autoOk`); Finpro solo con
  clave de origen inequívoca o la marca `fromCUITSource`.
  Aprender el DNI va SIN `await` en los flujos de carga. Los campos `dni*` / `cbuMode*` son `select:false`: no mandarlos a la app, a
  publicistas, a los webhooks salientes ni a un log en claro (`maskDni`); las notas internas del chat no llevan el DNI (las ve `comunidad`).
  A la IA de comprobantes los dos documentos se le piden SOLO con la función activa (`analyzeComprobante(content, { payerDoc:true })`):
  sin eso el pedido es byte a byte el de siempre. No renombrar
  `// ===== #242 CBU POR DNI` / `// ===== fin #242 CBU POR DNI =====` (ojo: en este repo `#242` es TAMBIÉN el bono general de carga; son
  cosas distintas). **IA de comprobantes:** pedir documentos nunca puede dejar en error un comprobante que apagado se leía (carga
  automática perdida): `PROMPT_DOCS` se arma por anclas desde `PROMPT` (si se rompe un ancla baja solo al pedido de siempre),
  `parseJsonLoose` no se toca y, con documentos pedidos, `rawText` lleva solo `_RAW_KEYS` — nunca el texto crudo de la IA.
  Sin la lista automática de documentos NUESTROS (`own.autoOk === false`) ninguna fuente automática aprende (`own_unknown`, #242c/d).
  **#246 (réplica del #244 de allá; en el código figura como `#244`):** hasta 3 cuentas especiales con tope diario / mensual que
  rotan (`dniCbu.pickAccount`, sin estado); lo cargado sale de las cargas MANUALES marcadas con `_dniCbuDepositAcct`
  (`metadata.dniCbuAcct`): un flujo nuevo de carga manual tiene que marcarlas.
  Detalle en `docs/ARCHITECTURE.md` §10.6. Test: `node scripts/test-dni-cbu.js`.
- **Registro compartido entre apps (#251, réplica del #251 de AUTOREEMBOLSOSjygactivo; APAGADO de fábrica, llave `sharedLedger` +
  `Config['sharedLedger'].mode` `warn`|`block`):** todo camino NUEVO que acredite una transferencia del banco llama a `_sharedClaim` justo antes de
  `girox.depositToUser` y suelta (`_sharedRelease`, con `await`) SOLO si la carga seguro no salió (`_sharedNotCharged`: un corte / 429 / 5xx NO es un
  rechazo; la candidata que el cajero no eligió, con `_sharedReleaseManual`). Una transferencia con un intento propio sin resolver (`_sharedDoubt`)
  nunca se cierra callada como `duplicate`. Decide solo ENTRE apps: no reemplaza a `claiming`, `HgcashCharge` ni la reference. `src/services/sharedLedger.js` es copia byte a byte del
  origen (protocolo común): no tocarlo en una sola app, ni cambiar el formato de `movementId`, `_normName` o `_bankFromKey`. `BANK_SHARED_URI` va en los
  secrets, nunca en el repo, el panel ni un log. No renombrar `// ===== #251 REGISTRO COMPARTIDO` / su `fin`. Detalle en `docs/ARCHITECTURE.md` §10.7.
  Test: `node scripts/test-shared-ledger.js`.
- **Funciones replicadas de PICA ROJA (#208, 2026-10-26):** TODAS arrancan APAGADAS y se prenden desde COMANDOS →
  "🧩 Funciones" (`src/services/featureFlags.js`, `Config['features']`). Toda ruta/cron de Datos IA, Alertas de
  estafa, Centro de avisos, piloto automático e historias tiene que consultar `featureFlags.isOn(...)`; un ítem nuevo
  del menú del panel lleva `data-feature="x"`. El sistema de notificaciones automáticas ANTERIOR (reglas, encuesta,
  `ScheduledNotif`) corre sólo con `legacyNotifs` ON. El registro es `Config['registrationMode']` `'open'|'invite'`
  (`_inviteOnlyBlocks`; también en el envío del OTP). **Historias (#210):** `Story` + `storyAutopilot`/`storyImage`;
  el bono "+X%" de una historia se aplica en la carga por el MISMO pipeline de la ruleta (`_pendingBonusFor` /
  `_settlePendingBonuses` → `_consumeStoryBonus`, source `story_bonus`). En el panel `deleteStory`/`loadStories` son de
  las historias de INFLUENCERS: las de la app se llaman `*AppStory`. **Centro de avisos / piloto (#211):** todo aviso
  automático nuevo sale como lote por `_createNotifBatchFromBody` (así cuenta para el tope `dailyCap`/`monthlyCap`) y toda
  push nueva lleva `data.kind` ('promo' masivo · 'personal' lo del cliente) para respetar `User.notifPrefs`. El piloto
  pre-programa `ScheduledCampaign.autoKey 'ap-*'`: no borrar ese índice único.
- **Pushes con la RULETA** (2026-09-07 → #206): `notificationService.isRouletteText` bloquea el
  envío en las 5 funciones (`blocked:'roulette'`) y el seed del boot migra reglas/plantillas
  SOLO si la ruleta diaria está APAGADA en el panel (`setRouletteActive`, lo setea
  `getDailyRouletteConfig()`). Con la ruleta ACTIVADA (default) las pushes pasan.
- **Username tomado en 1girox por OTRA estructura** (2026-09-07):
  `syncUserToPlatform` devuelve `code:'username_taken_foreign'` y TODAS las altas
  rebotan sin dejar cuenta local (una cuenta así "vinculada" es inoperable para
  siempre: username nuevo).
- **Alta pública = nunca vincular (#250, réplica #279c de BUFFALOGIROX; robo de cuentas con plata real):** `/api/auth/register`,
  `/api/auth/register-quick` (cerrado con 410) y `/api/landing/signup` RECHAZAN si 1girox dice que el jugador ya existe
  (`alreadyExists`): 400 "Ese nombre de usuario ya está en uso" (landing: 409), ANTES de crear User / ChatStatus / ReferralEvent.
  El alta pública no prueba la clave del jugador. Un jugador que ya existe entra por el login (valida su clave en 1girox) o lo
  vincula un cajero desde el panel. Toda alta pública NUEVA hace lo mismo. Test: `node scripts/test-signup-no-link.js`.
- **Roles:** `user`, `admin` (todo), `depositor` (solo cargas), `withdrawer` (solo
  retiros), `publisher_admin` (solo crea usuarios de su publicista — lockdown via
  `PUBLISHER_ADMIN_ALLOWED_PATHS`).
- **Auth:** JWT por header Authorization O por cookie httpOnly `admin_api_session`
  (el panel admin usa cookie).
- **Mensajes automáticos al usuario** son editables desde la sección COMANDOS
  (comandos `/sys_*`). Usar el helper `renderSystemCommand(name, fallback, vars)` para
  cualquier mensaje automático nuevo.
- **Transaction** (cargas/retiros) es permanente (sin TTL). **Message** tiene TTL de 3
  días. La analítica de clientes se basa en Transaction.
- **Montos en PESOS.** ⚠️ Ojo si mirás código o docs viejos: JUGAYGANA trabajaba en
  centavos y todo se multiplicaba ×100. **1girox NO** — se manda el monto tal cual, con
  decimales si hace falta. Multiplicar por 100 sería cargar 100 veces de más.
- **No hay NINGUNA sesión que renovar.** Auth por `X-Api-Key` fija en todo, incluido
  el netwin. Se fueron `ensureSession`, el mutex de login, `isHtmlBlocked` y el Bearer
  del panel (con `giroxReportsService`, eliminado el 2026-07-31).
- **Bonos automáticos APAGADOS por flags** (owner 2026-06-24): `INACTIVIDAD_DISABLED`
  y `BONUS_STRATEGY_DISABLED` (server.js) + `CHARGE_BONUSES_DISABLED`
  (notificationRulesService) + bonos de encuesta con `bDays=[]`. Tope 30% en TODO lo
  automático (cap de lectura en `_getActivePromoBonus` incluido).
- **Bandeja del banco / cierre diario (#183, réplica 1:1 del #155 del gemelo
  AUTOREEMBOLSOS):** una transferencia hgcash = UNA acreditación. Toda carga que venga
  del banco deja el vínculo en las dos direcciones (`BankMovement.transactionId` +
  `chargeSource` y `Transaction.metadata.movementId`), y la carga ASIGNADA desde la
  bandeja va SIEMPRE por `hgcashAutoCarga({assign})` (misma reference `vip-hg-*`, mismo
  candado por coelsa). Si no, el cierre diario (`src/services/bankCloseService.js`,
  Telegram 00:05 ART) lo marca. Mismos nombres de modelos/endpoints/funciones del panel
  que el gemelo: no renombrar. El cruce con el cajero queda `sin_datos` hasta que 1girox
  informe el saldo del agente.
- **Multi-instancia (AWS EB):** los crons son `setInterval` en CADA instancia; su
  idempotencia depende de índices únicos (EncuestaFire.slotKey, InactividadFire.fireKey,
  HgcashCharge.chargeKey, DailyRouletteSpin userId+dateKey). No quitar esos índices.
- **Front frágil:** cientos de `onclick` inline dependen de funciones en `window.*`
  (no renombrar exports sin actualizar el HTML/strings). Tabla de usuarios del panel
  acoplada a `USERS_LIST_FIELDS` del backend (columna nueva ⇒ sumar campo al select).
  Detalle completo de trampas en `docs/ARCHITECTURE.md` §7.

- **Píxeles de Meta (#214):** se cargan desde COMANDOS → "📣 Píxeles de Meta por publicista" (`Config['metaPixels']`, token cifrado)
  además de SSM. Un evento de Meta nuevo SIEMPRE lleva `externalId` (User.id) para que vaya al píxel del publicista del cliente; la
  carga automática del banco manda `Purchase` (#213). Un "código de prueba" cargado convierte TODOS los eventos de ese píxel en
  eventos de prueba (no cuentan): vacío fuera de las pruebas.
- **Webhooks salientes y prefijo (#197, réplica del gemelo AUTOGIROXcompartido):** todo flujo
  NUEVO de registro o carga llama `outboundWebhook.notify('registro'|'carga', user, {...})` al lado
  de su `fbAdsWebhook.notify` (fire-and-forget). El username de la landing y las altas del panel
  salen de `getUsernamePrefix()` (`Config['usernamePrefix']`): no hardcodear "gx"/"g1"/"girox".
  `GET /api/config/access` es público y lo piden el panel y la PWA al arrancar.
  **Último acceso por campaña (#241):** `attribution.last_touch_*` sale de `User.lastTouchUrl/At/Code` (altas, `POST
  /api/attribution/touch` con sesión, `POST /api/landing/touch`). Informativo: **`lastTouchCode` no decide el publicista; eso es solo
  `lastTouchCampaign`, que `/api/landing/touch` escribe únicamente con fbc válido — no ampliar lo que esa ruta (sin sesión) cambia sin
  fbc**, y en la landing no mandar fbc si el acceso no trae `fbclid`. Test: `node scripts/test-last-touch.js`.

- **iPhone instalada CON SESIÓN (#207):** `GET /manifest.json` es una ruta dinámica (antes de
  `express.static`) que mete el token de instalación en `start_url` (`?instal=`); la PWA lo canjea
  en `/api/auth/install-token/redeem`. El token (`User.installTokenHash`, 7 días, reutilizable) es
  DISTINTO del access link de un solo uso: no reusar `accessLinkHash` para esto. Todo flujo que
  cambie la clave tiene que borrar `installTokenHash`. El diagnóstico vive en
  `GET /api/admin/install-diag`.

- **Landing externa (#198 → #225):** `landing/` apunta a `https://cargas1girox.com` (NUNCA
  vipcargas.com: Cloudflare le mete challenge al preflight y la landing muestra "Sin conexión").
  Desde #225 tiene el diseño de la landing de PICACOMPARTIDO adaptado a carga MANUAL con agente 24 hs
  y pinta los % reales desde `GET /api/landing/info` (nada hardcodeado: un beneficio nuevo que la
  landing prometa se agrega a ese endpoint). Todo endpoint que la landing llame cross-origin va en
  `LANDING_OPEN_CORS_PATHS`. El alta devuelve `accessUrl` con `ir=creds` (recuadro usuario+clave
  en la PWA) y `metaEventId`; `ir=casino` es legacy.

- **Lotes y Cronograma (#195):** el POST `/api/admin/notif-batches` es un wrapper de
  `_createNotifBatchFromBody(body, user)`; cualquier validación/efecto nuevo del lote va en esa
  función (así lo heredan las campañas programadas). Las rutas del cronograma son
  `/api/admin/cronograma*` porque `/api/admin/campaigns` YA es de publicistas: no reusar ese path.
  El compositor push (`/api/notifications/send-batch`) es un wrapper de `sendBatchPush` en
  `notificationRoutes.js` (misma regla: lo nuevo del envío va en la función).

## Flujo de trabajo del asistente

1. Leer `WORKLOG.md` al iniciar.
2. Hacer el cambio. Validar sintaxis (`node --check` en archivos tocados) **y, si se
   tocó `server.js`, correr `node scripts/check-tdz.js`** (detecta usos de nivel
   superior antes de su `require` y rutas antes de `const authMiddleware`: `node
   --check` NO los ve y tumban el server al arrancar — pasó el 2026-09-16). No hay
   node_modules local, así que no se puede correr el server; sólo syntax check).
3. Actualizar `WORKLOG.md`.
4. Commitear y pushear a `main` cuando el owner lo pida (o si pidió "todo seguido").

## Reglas permanentes del owner (valen en TODOS sus repos)

- **Todo lo de BANCO / CBU se activa desde 🏛️ Bancos — Configuración (owner, 2026-12-15):** "que todo lo que sea BANCO, CBU, etc. se
  active desde BANCOS CONFIGURACION y no desde COMANDOS". Las llaves y tarjetas de funciones de banco / CBU van en esa sección, nunca en
  COMANDOS (llaves: sumar a `featureFlags.BANK_KEYS`, bloque 🔌 Funciones de banco). Hoy: CBU por DNI y el registro compartido (#251).
- **CBU por DNI (owner, 2026-12-06):** el DNI del cliente se guarda SIEMPRE como DNI (nunca CUIT/CUIL) y solo del documento de QUIEN
  ENVÍA (nunca del titular / banco que recibe); ante la duda no se guarda nada. El comprobante es fuente válida y activa el CBU especial
  por sí solo ("no va a pasar nunca q fingan un dni falso"). Sin DNI conocido ⇒ el CBU de todos. No cambiarlo sin que el owner lo pida. Y nunca
  se le anota a un cliente el documento de una cuenta NUESTRA ni el de un tercero por un vínculo hecho a mano ("que no sea un descontrol").
- **Sorteos — quién ve y quién toca (owner, 2026-12-05):** la sección Sorteos del panel la pueden VER todos los roles del panel; configurar y acreditar premios, solo el admin general (sea o no el owner). No restringir la lectura ni abrir la escritura sin que lo pida.
- **Reenvío de webhooks de hgcash (owner, 2026-12-05):** el destino por defecto del reenvío (a otra app) es INTENCIONAL: sirve para usar la misma cuenta hgcash en dos apps. No quitarlo ni cambiarlo sin que el owner lo pida.

- **Bono general de carga: el % lo elige el owner (owner, 2026-12-04):** el bono general NO lleva el tope de 30% de los bonos
  automáticos ni ningún otro tope de % fuera del rango del panel (1–200%): se configura el bono que el owner quiera. Y va en TODA carga
  manual (también correcciones/devoluciones hechas desde el modal de carga): NO agregar un tilde "sin bono general". No cambiar ninguna
  de las dos cosas sin que el owner lo pida.
- **AUDITAR ANTES DE REPLICAR (owner, 2026-11-25):** cuando un cambio se va a replicar a los demás repos con subagentes,
  ANTES se lanza un subagente auditor independiente que revise errores al detalle y en profundidad sobre lo implementado en el
  repo de origen (se le da el diff y el código, no la conclusión). Recién con sus hallazgos corregidos se replica — y conviene
  hacerlo también antes de decirle al owner que despliegue. Motivo: un subagente que replicaba encontró un error ya desplegado
  (una `function` nueva con el mismo nombre que otra existente, que la pisaba por hoisting). Chequeo mínimo propio antes de cerrar
  un cambio en `server.js`: buscar declaraciones `function` duplicadas
  (`grep -oE '^(async )?function [A-Za-z0-9_$]+' server.js | awk '{print $NF}' | sort | uniq -d` tiene que salir vacío);
  ni `node --check` ni los tests lo avisan.
- **El "reembolso en vivo" (cashback acumulativo) NO se usa (owner, 2026-11-25):** está apagado en todas las apps y no se va a
  usar. No plantear riesgos, pendientes ni trabajo sobre ese flujo salvo que el owner lo pida.
- **NADA SOLO EN LA MEMORIA LOCAL (owner, 2026-11-25):** el owner trabaja en Tails y al reiniciar se borra todo lo local,
  incluida la memoria del asistente (`~/.claude/...`). Toda regla, preferencia o dato que el owner pida recordar se escribe
  en ESTE archivo (sección "Reglas permanentes del owner"), se commitea y se pushea en el momento — y si vale para todas sus
  apps, en el `CLAUDE.md` de TODOS sus repos. La memoria local sirve, a lo sumo, de copia dentro de la misma sesión.
