# ARCHITECTURE — Cómo funciona VIPCARGASANTINO

> Mapa arquitectónico para entender el repo y modificarlo sin romper nada.
> **No reemplaza leer el código** del área puntual que vayas a tocar — el código es la
> verdad y este doc puede quedar viejo. Si encontrás algo desactualizado acá, corregilo
> (regla permanente en CLAUDE.md: este doc se actualiza junto con WORKLOG.md).
>
> Última actualización: **2026-12-04** — **Bono general de carga (#242, réplica #267/#268/#270 de BUFFALOGIROX)**: un % en TODAS las cargas
> hasta una fecha, va el mayor (§5, "Bono general de carga"). Antes: **2026-11-22** — **Retiros: candado anti pago doble, alerta de pagos por fuera de la app, comprobante Finpro y
> estado VERIFICANDO (#232–#234, réplica #219–#221 de AUTOREEMBOLSOSjygactivo)**: ver las secciones del final ("Candado anti pago doble…").
> Antes: **2026-11-20** — **BANCOS como AUTOREEMBOLSOSjygactivo (#230)**: Finpro hasta 3 cuentas (`Config['finproAccounts']`,
> migra sola la cuenta única a `f1`), 3ª llave `Config['bankShown']` (qué cuenta ve el cliente), rotación automática (`Config['bankRotation']`),
> barra única `/api/admin/bank-in-use`, pago por el otro banco (`body.provider`) y candados anti doble pago entre bancos (§5 "Bancos desde el #230").
> Antes: **2026-11-13 (b)** — **BONO WAGER (#226→#227)**: saldo promocional de 1girox como alternativa al
> bono normal, tanto en los bonos de una carga como en los regalos sin carga; se da con el PROMOCIONAL SUELTO
> (`girox.creditPromo`, `POST /players/{u}/promo`, probado en vivo), `Config['bonusKind']` (COMANDOS → "🎟️ Tipo de bono", sin
> códigos), `src/utils/bonusKind.js`, references `vip-depwager-*` / `vip-hgw-*`, Transaction `'wager_bonus'`, `giftFlow` en los
> regalos, `wager` en los saldos (§2, §4.1, §4.4, §4.5b, §5, §6, §9). Antes: **2026-11-03 (e)** — landing `landing/` con el diseño de PICACOMPARTIDO adaptada a
> carga manual con agente 24 hs + `GET /api/landing/info` público (#225, §4.10). Antes (d): sección propia "🏛️ Bancos — Configuración" en el panel
> (#224: todo lo de bancos salió de COMANDOS; mismos ids/endpoints). Antes (c): hasta 3 cuentas hgcash con cuenta ACTIVA rotable con un
> botón (`Config['hgcashAccounts']`, #223; las cargas entran por todas, la activa paga y es lo que ve el cliente,
> cada pago recuerda su cuenta). Antes (misma fecha, b): interruptor del bono por instalar la app
> (`Config['installBonus'].enabled`, #222; apagado = sin cartel ni reclamo ni /sys_install_app,
> los pendientes ya reclamados se cobran igual). Antes (misma fecha): **Bono de 1ª carga por PUBLICISTA (#221)**: regla
> pct/tope/excedente por campaña (`Config['publisherFirstBonus']`), resuelta al vuelo para los
> derivados creados desde el panel, aplicada por el server en la primera carga vía
> `_pendingBonusFor`/`_settlePendingBonuses` (excluye al bono por instalar en esa carga); card en
> Configuración, banner 🤝 en el chat (§2 User, §5, §6, §9). Anterior: **2026-10-27 (b)** — **Webhooks de Finpro (#220)**: `POST /api/finpro/webhook`
> (secundario: entrantes/salientes de nuestros CVUs, firma HMAC `timestamp.rawBody`, dedupe por
> `fp:<notification_id>` + coelsa, titular por Coelsa) y callback de retiros firmado; secreto en
> panel/SSM; multi-CVU. Antes (misma fecha): **Finpro como SEGUNDO BANCO con API** paralelo a hgcash
> (#217–#219, réplica #368–#370 de AUTOGIROXcompartido): `finproService`, sección "🏦 Bancos
> automáticos", cargas verificadas por comprobante (`verify/incoming`, sin webhook) que entran a
> `hgcashAutoCarga` con los candados y vínculos del #183, retiros por `transfers/cvu` (un proceso
> por pago, secuencial por CVU), panel 🟣 Finpro (§2 BankMovement/Comprobante/PendingPayout, §4.8
> env, §5 "Finpro", §6 panel, §7 crons, §9 trampas). Anterior: **2026-10-19** — LANDING EXTERNA nueva (carpeta `landing/` = la de
> PAUTANUEVAsantino apuntando a cargas1girox.com) + flujo `ir=creds`, `/api/meta-pixel-id`,
> **2026-10-21** — iPHONE instalada CON SESIÓN (#207): token de instalación reutilizable 7 días
> (`User.installTokenHash`), manifest dinámico `/manifest.json?a=…&menu=…` → `start_url` con
> `?instal=`, canje en `auth.js`, diagnóstico `/api/admin/install-diag` (§2 User, §5, §6 PWA, §7).
> Mismo día — RULETA DIARIA replicada del gemelo PAUTANUEVAsantino (#206): config con
> `enabled/requireDeposits/depositDays`, giro cada 24 h, % EXTRA que vence a las 24 h, Bonificación
> propia por cada bono aplicado en una carga, reinicio por usuario, candado de pushes condicional
> (§2 DailyRouletteSpin/Transaction, §5 ruleta, §6 panel/PWA, §7). Anterior:
> `/api/landing/touch` y `User.lastTouchCampaign` (#198; §2 env, §4.10, §6 access-link/casino).
> Mismo día: PREFIJO de los usuarios nuevos y WEBHOOKS SALIENTES a
> publicistas, réplica del gemelo AUTOGIROXcompartido (#197; §2 Config/OutboundWebhookQueue, §4.10
> landing, §5 webhooks, §6 panel/PWA, §7 worker, §9). Anterior: **2026-10-10** — credenciales hgcash y
> reenvío de avisos desde el panel (#192, §5 auto-carga). Anterior: **2026-10-07** — LOTES CON REGALO completos, réplica del gemelo
> (#191): % AUTOMÁTICO en la carga con tope y franja, audiencia segmento, horas de uso
> tras canjear, fichas con RECLAMO (§2 NotifBatch/PromoBonus, §5 lotes + hooks en las
> cargas, §6 panel/PWA, §9). Misma sesión: cambio de clave con "cerrar sesión en los
> otros dispositivos" conserva la sesión del dueño (§2 User.tokenVersion, §5).
> Antes: 2026-09-18 — RULETA DIARIA con premios editables (dinero
> con rollover / bonificación % en la próxima carga / peso) y elegibilidad editable;
> BONO por instalar la app con tope y excedente; sugerencia automática del bono en
> Depositar (§2 DailyRouletteSpin/User, §5 ruleta y bono instalación, §6 panel, §7).
> Antes: 2026-09-16 — ROLLOVER GLOBAL de bonos (§4.5, §4.1 `creditGift`,
> §6 card, §9) + MULTICUENTA por TITULAR del comprobante (§2 Comprobante.originHolderKey,
> §5 comprobantes/auto-carga, §6 fraud-check, §9). Espec en
> `docs/ESPEC-ROLLOVER-GLOBAL-Y-MULTICUENTA-TITULAR.md`.
> Antes: 2026-09-11 (2ª tanda) — 🏦 BANDEJA DEL BANCO en tiempo real,
> carga manual anclada, bajadas y cierre diario (réplica del #155 del gemelo; §2 modelos
> BankSweep/DailyClose/CashierSnapshot + campos de BankMovement, §4.8 envs TELEGRAM_*,
> §5 auto-carga/bajadas/cierre, §6 panel, §7 cron, §9 trampas).
> Antes (misma sesión): REEMBOLSO EN VIVO acumulativo de por vida
> sobre plata real + reembolsos por período que descuentan `bonus.granted` y lo ya
> cobrado (espec en `docs/ESPEC-REEMBOLSO-1GIROX.md`; §2 CashbackClaim + campos
> User, §4.4 reference `vip-cbk`, §4.6 bloque `bonus` del /stats, §5 flujo, §6
> panel/PWA, §9 trampas).
> Antes: 2026-09-07 — regalos (reembolsos, ruleta, rakeback, bono
> VIP, referidos) pasan a acreditarse como BONO 0 "regalo directo" en vez de depósito
> (§4.5, §4.4 nota, §4.8 env `GIROX_GIFT_AS_BONUS`, §4.11, §9). Manual Partner API
> v1.15 guardado en `docs/PARTNER-APIv1.15.pdf`.
> Antes: 2026-08-14 — lote de features portadas del proyecto
> hermano (#153-#158): §2 (NotifBatch + PromoBonus con exención 'lote'), §4.4
> (reference vip-nbatch), §5 (mínimos de reembolso + flujo completo de lotes con
> regalo), §6 (Cerrados 48hs paginados, cards de lotes, Datos 2.0, admin-sw v31),
> §7 (motor _processNotifBatchQueue).
> Antes: 2026-08-03 — niveles VIP por apostado acumulado (réplica de
> Stake): §2 (VipWagerMonth + campos User), §4.4 (references vip-lvl/vip-rake), §4.6
> reescrita (el scraping del panel se ELIMINÓ en la v1.9 — ahora stats por username con
> la Partner API), §4.8 (envs VIP_*, se fueron las GIROX_ADMIN_*), §5 (flujo VIP +
> reembolsos corregido), §7 (crons VIP).
> Antes: 2026-07-31 — migración JUGAYGANA → 1girox (§4, flujos de plata de §5, trampas).
> Lectura integral previa: 2026-07-09 (server.js completo, 28 modelos, servicios, PWA y
> panel). Los números de línea derivan con cada cambio — usalos como referencia
> aproximada y confirmá con grep.

Índice:
1. Visión general del negocio
2. Modelos de datos y relaciones
3. Ciclo de request / autenticación / roles
4. Integración 1girox (Partner API + panel de reportes)
5. Flujos principales (paso a paso)
6. Front-end: PWA cliente y panel admin
7. Motores automáticos / crons
8. Convenciones importantes
9. Trampas / "no rompas esto"

---

## 1. Visión general del negocio

Sala de juegos para Argentina que es un **wrapper sobre 1girox** (plataforma de juego
externa; Partner API REST/JSON, panel de administración `admin.1girox.com`, web del
jugador `1girox.com`). Hasta el 2026-07-31 la plataforma era **JUGAYGANA**
(`admin.agentesadmin.bet` / `jugaygana44.bet`) — ver §4 para la migración.
El sistema VIPCARGAS:
- Capta jugadores (pauta/publicistas/referidos/orgánico) y los crea en 1girox por API.
- Gestiona **cargas** (manuales por agente, o AUTOMÁTICAS vía banco hgcash + IA de
  comprobantes) y **retiros** (self-service con confirmación de agente y pago
  automático por hgcash).
- Da **reembolsos** sobre la pérdida real/NETWIN (diario/semanal/mensual), **ruleta
  diaria**, **fueguito** (racha), **bono instalación $5.000**, **referidos** (8% de
  netwin → owner-revenue, y 7% de eso al referidor) y **campañas/publicistas** con
  sub-atribución por influencer.
- El "saldo real" del jugador vive en 1girox; VIPCARGAS guarda atribución, bonos,
  reclamos y el registro permanente de transacciones.
- Al casino se entra por **login único (SSO)**: el botón CASINO pide un link de acceso
  de un solo uso — el cliente ya no tipea usuario ni contraseña de la plataforma.

UX del cliente: PWA (`public/`) con chat en vivo (Socket.IO) + push (FCM). Los
agentes operan desde `public/adminprivado2026/`. Deploy: AWS Elastic Beanstalk
(posible multi-instancia → Redis para socket.io adapter, rate-limits y locks).
Secrets desde AWS SSM cargados async en el bootstrap (final de server.js).

## 2. Modelos de datos y relaciones (`src/models/`)

Todos los modelos canónicos viven en `src/models/`. `config/database.js` los
re-exporta (NO los redefine, salvo **ExternalUser** y **UserActivity** que son
exclusivos suyos) y es el `connectDB` REAL que usa server.js (TTL de mensajes con
autorreparación de índice). `src/models/index.js` tiene OTRO connectDB con las
migraciones de índices de referidos — **NO se usa desde server.js** (solo exporta
modelos); sus migraciones corren únicamente si algo llamara a ese connectDB.

### Núcleo
- **User** — jugadores y staff. Claves: `id` (uuid string — casi todo el código usa
  `id`, NO `_id`), `username` + **`usernameLower`** (copia indexada para búsquedas
  case-insensitive; la mantiene un pre-save + backfill en cada arranque — ver
  `findUserByUsernameCI`), `password` (bcrypt vía pre-save), `role`, `phone` +
  **`phoneKey`** (clave normalizada para unicidad — quita país/0/9 AR), `phoneVerified`,
  `phoneVerificationPending` (bloquea SOLO retiros), `mustChangePassword` (bloquea casi
  todo vía authMiddleware), `tokenVersion` (revocación de sesiones; ⚠️ al subirlo
  desde el cambio de clave con `closeAllSessions`, el endpoint devuelve un `token`
  fresco para que el dispositivo del dueño siga adentro — #190, helper
  `_issueFreshSessionAfterRevoke`), `isBlocked`/
  `blockReason`. **1girox:** `giroxUserId` (ID numérico del jugador — desde la v1.9 lo
  devuelve el propio `stats` y se persiste "gratis"; ya no bloquea nada, todo va por
  username), `giroxSyncStatus`
  (`pending|synced|linked|error|invalid_username|not_applicable`), `giroxSyncError`,
  `giroxPasswordSynced` (la clave local es bcrypt irrecuperable: los migrados se crearon
  con clave random y la real se replica en el próximo login). Campos `jugaygana*`
  (`jugayganaUserId/Username/SyncStatus/SyncError`) y `source:'jugaygana'` **se conservan
  intactos para poder revertir** — ya no se usan para operar. FCM: `fcmToken` legacy + `fcmTokens[]`
  (multi-dispositivo, `context:'standalone'` = PWA instalada). Atribución:
  `acquisitionCampaign/Source/Influencer/Utm`, `createdByEmployeeId`. Referidos:
  `referralCode`, `referredByUserId`. Meta: `metaFbc/metaFbp/landingUrl`.
  Anti-multicuenta: `registrationIp/UserAgent`. Panel: `tags[]`, `adminNotes`,
  `tagHistory`. **VIP:** `lifetimeWagered` (cache de la suma de VipWagerMonth, sólo se
  actualiza con `$max`), `vipLevel` (0 = sin nivel; NUNCA baja; se avanza recién
  DESPUÉS de acreditar el bono del nivel), `vipLevelUpdatedAt`. Otros:
  `installBonusClaimed`, `notificationPlan`, `notifMonthlyCounts`,
  `loginWithoutPassword`, `withdrawalAccount`, `pendingAccessCode`. **#221:**
  `publisherFirstBonusStatus` ('none'|'used'; no hay 'pending': la regla se evalúa al vuelo) +
  `publisherFirstBonusUsedAt/UsedBy/Campaign/Amount` (trazabilidad del bono de 1ª carga por publicista).
- **Transaction** — registro PERMANENTE (sin TTL). `type`: deposit|withdrawal|bonus|
  refund|transfer|referral_commission|fire_reward|rakeback|vip_levelup|roulette
  (`roulette` desde 2026-09-07: antes la ruleta no escribía Transaction; desde #206 lleva
  `metadata.source:'daily_roulette'`). **#206:** todo bono automático aplicado ADENTRO de una
  carga (% de la ruleta diaria, bono por instalar la app, lote con regalo) deja además una
  Transaction `type:'bonus'` propia con `metadata.source` ('daily_roulette' | 'install_bonus' |
  'notif_batch'), `appliedOnDeposit:true` y `depositTxId` (`_recordAppliedBonusTx`); la base del
  reembolso en vivo las excluye porque ya cuenta `deposit.bonus`.
  **#226/#227:** `wager_bonus` = SALDO PROMOCIONAL (bono wager) otorgado por un bono de CARGA
  (`_recordWagerTx`; `metadata.source 'wager_bonus'`, `flow`, `depositTxId`, `appliedOnDeposit`).
  Plata ficticia: tipo propio para que NINGÚN reporte de plata real lo cuente (todos son listas
  blancas de tipos); la carga lleva en `bonus` solo lo normal y `metadata.wagerBonus {amount,
  flows}`. Un REGALO sin carga dado como wager conserva su tipo (refund, roulette, fire_reward…)
  con `metadata.creditedAs 'wager'` (sigue contando como regalo). `DailyRouletteSpin.usedWagerARS`
  = % de ruleta dado como wager. (`User.wagerCodesUsed` quedó sin uso: era de los códigos del #226.)
  `metadata.creditedAs` ('bonus'|'deposit') en ruleta y fueguito = cómo salió de
  verdad hacia 1girox (fallback a depósito queda registrado).
  `metadata.source` distingue regalos ('install_bonus','welcome_gift') y devoluciones
  ('payout_refund') que se EXCLUYEN de los reportes de carga real. **Fuente de toda la
  analítica.**
- **VipWagerMonth** — apostado de casino de un usuario en un mes calendario (ART).
  Base del acumulado VIP (`User.lifetimeWagered` = suma de estos buckets). Único por
  `userId+monthKey`; el motor SIEMPRE escribe con `$set` (nunca `$inc`) → recalcular
  es idempotente y multi-instancia-safe. `closed:true` = mes terminado y recalculado
  completo (no se vuelve a consultar a la plataforma).
- **Message** — chat. **TTL 3 días** (índice sobre `timestamp`, autorreparado en
  connectDB). `senderRole` define el lado; `adminOnly:true` = solo lo ven admins;
  `metadata.kind:'welcome'` = throttle de bienvenida.
- **ChatStatus** — estado de conversación (open/closed/payments/comunidad + category
  cargas/pagos). Se crea recién con ACTIVIDAD del usuario (welcome o primer mensaje),
  no al crear la cuenta. Lleva el reloj SLA (`pendingSince/Preview/Type`).
- **ChatDelay** — snapshot permanente de demoras de atención que superaron el umbral
  (sobrevive al TTL de Message). Umbrales: cargas 2min / pagos 30min (configurables).

### Plata / banco automático (hgcash + Finpro)
- **BankMovement** — cada transferencia que un banco con API nos informa: hgcash
  (`provider:'hgcash'`, default, webhook) o **Finpro** (`provider:'finpro'`: #220 del WEBHOOK
  secundario — `eventType 'finpro.webhook'` — o #217 de la VERIFICACIÓN por comprobante
  `transfers/verify/incoming` — `eventType 'finpro.verify'` — vía `_finproIngestIncoming`;
  `movementId:'fp:<notification_id>'` o `'fp:coelsa:<coelsa>'` / `'fp:auth:<autorización>'`,
  y además dedupe por `coelsaCode` entre canales; `status` siempre `done`, `externalId` =
  authorization_code (salientes de Finpro clasificadas como pago: `externalId` = payout.id),
  `accountId` = id interno de la cuenta Finpro si el aviso lo trae, `processedEvents` = orígenes
  ya procesados). Salientes/entrantes a otro CVU de Finpro: `_finproIngestLedger` → `ignored`
  (solo libro). `matchStatus`:
  pending→claiming→shadow_matched|auto_charged|manual_charged|needs_review|duplicate|
  error|ignored. Dedupe por `movementId` único.
- **Comprobante** — cada imagen que la IA (Claude vision) clasificó como comprobante.
  `originHolderKey` (#184) = titular de origen normalizado (`src/utils/holderKey.js`,
  ≥2 palabras y ≥8 letras) para cruzar multicuenta entre usuarios aunque el banco no
  tenga API.
  `dedupeKey` (N° operación normalizado, descartando CBU/CUIT) + `imageHash` (SHA-256)
  para detectar reutilización. `bankMatchStatus` para la auto-carga.
  `finproVerifyStatus` + `finproVerify` (#219): estado/detalle de la verificación contra
  Finpro (`pending` → cron cada 2 min hasta 90 min → `gave_up`; `confirmed` | `ambiguous` |
  `error` | `resolved`; `finproVerify.nextAt` es el claim atómico del cron).
- **BankMovement** — cada movimiento que hgcash notifica por webhook (ver arriba).
  **Desde 2026-09-11 (#183):** `fromKey` (identidad bancaria normalizada del titular),
  `chargeSource` (auto | assigned | manual_link | legacy_amount | legacy_name |
  close_link), `transactionId` (Transaction.id de la acreditación vinculada),
  `assignedBy/At`, `resolution/resolutionNote/resolvedBy/At` ("no corresponde"),
  `outKind` (payout | sweep | unknown), `payoutId`, `sweepId`.
- **BankSweep** (#183) — BAJADAS: salidas de hgcash a un CBU externo (financiera) para no
  acumular capital; solo admin general / pagos; externalID `sweep-<id>`; registro permanente.
- **DailyClose** (#183) — cierre diario por `dateKey` ART: `summary`, `cashier` (cruce con
  el cajero 1girox — hoy `sin_datos`), `bank` (saldo hgcash), `diffs[]` con `key` estable y
  `resolved`.
- **CashierSnapshot** (#183) — saldo del cajero (cuenta agente 1girox) tras cada operación
  de plata + `opAmount` con signo; TTL 120 d. ⚠️ La Partner API v1.15 NO informa el saldo
  del agente → colección vacía hasta que 1girox lo agregue (`giroxService.
  setCashierBalanceHook` ya está cableado para `agent_balance`).
- **HgcashCharge** — candado de idempotencia de la carga automática: índice único por
  `chargeKey` (coelsaCode) — la MISMA transferencia se acredita UNA sola vez entre
  instancias. Si la carga falla en 1girox, el registro se BORRA para permitir retry
  (el retry manda la misma `reference`, así que no puede duplicar del otro lado).
- **PendingPayout** — retiro self-service pendiente de que un agente confirme.
  `deductAtPay:true` (flujo actual) = las fichas se descuentan AL CONFIRMAR, no al
  solicitar. `debitConfirmed` = verificación anti-retiro-fantasma (el saldo tiene que
  haber bajado de verdad). `status`: pending_review→paying→paid|failed|cancelled.
  `paidVia`: `hgcash` | `finpro` | `other_bank`. Finpro (#218): `fpProcessId` (uuid del lote; se
  REUSA en un reintento solo si `fpAccepted:true`), `fpTransactionId` (≤ 11 chars,
  `'P'+sha1(id)[0:10]`), `fpCoelsaId` (coelsa del pago = comprobante para el operador),
  `fpAccepted` (true aceptado 0201 / false rechazado / null sin respuesta o no enviado).

### Captación / marketing
- **Campaign** — publicista/pauta. `code` inmutable (va en la URL). **`giroxApiKey`**
  (`select:false`, texto plano, formato `pk_...`) = la cuenta del publicista en 1girox:
  una key sola reemplaza al par usuario+contraseña de sub-agente que había en JUGAYGANA
  (la jerarquía la define la key). **`hasGiroxKey`** es el espejo booleano SIN
  select:false para que el listado del panel muestre el badge sin traer el secreto —
  mantenerlo en sincronía en TODOS los caminos que escriben o limpian la key.
  **`giroxApiKeysExtra`** (2026-08-19, `[String]` select:false) = POOL de keys
  adicionales del MISMO publicista (ver §4.3: N keys = N×60/min). Los campos
  `jugayganaUsername/jugayganaPassword` quedan para revertir. También `influencers[]`
  (lista fija para sub-atribución analítica).
  **⚠️ RUTEO POR DUEÑO (2026-08-05):** la key MASTER NO ve por Partner API a los
  jugadores creados bajo un sub-agente. `User.giroxOwnerCampaign` marca la campaña
  dueña (se setea en el alta del publisher_admin con key OK) y `giroxService` firma
  TODAS las operaciones de ese jugador con la key de esa campaña (keyResolver
  inyectado desde server.js, cache 60s; el batch de stats se agrupa por key).
  Consecuencia: las cargas a esos jugadores salen del SALDO del sub-agente en
  1girox — mantenerlos fondeados.
- **CampaignClick** (TTL 90 días), **InfluencerStory** (placement con costo; la
  atribución de registros es por VENTANA HORARIA calculada a demanda en
  publisherAnalyticsService).
- **Referral**: ReferralEvent (atribución, 1 por referido), ReferralCommission
  (cálculo por período `YYYY-MM`, con liquidación INCREMENTAL/delta —
  `settledOwnerRevenue`), ReferralPayout (pagos, soporta múltiples por período).

### Notificaciones / retención
- **NotificationRule** (+ Suggestion con approval-gate 48h, + NotificationHistory con
  tracking de ROI), **NotifTemplate** (tipos: invitacion|regalo|reembolso — bono_50/100
  ELIMINADOS), **ScheduledNotif** (once/daily/weekly, worker cada 60s), **PromoBonus**
  (bono de carga vigente, 1 sola carga; cap de LECTURA a 30% en
  `_getActivePromoBonus` SOLO para bonos automáticos — los de LOTE,
  `sourceRuleCode:'lote'`, están EXENTOS porque los configura un agente a mano,
  hasta 200%; con `opts.includeFixed` el endpoint admin también ve regalos de
  $ fijo → cartel "REGALO PENDIENTE". **#191:** `autoApply` (el % lo aplica el
  SISTEMA en la carga), `applyScope first|all`, `applyFromMin/ToMin` (franja
  diaria en minutos ART), `rolloverX` (null = global/default), `usesCount`,
  `usesTotalBonus`), **NotifBatch** (lote de notificaciones
  con regalo, 2026-08-14: recipients embebidos con channel/delivery/claimedAt/
  promoBonusId/credited*, modos code/window, giftType percent/fixed, código
  público con maxClaims, `sendDone` para el motor reanudable — ver §7. **#191:**
  `applyMode agent|auto`, `applyScope`, `applyFromMin/ToMin`, `useHours` (horas para
  usar el bono tras canjear, modo código), `claimRequired` (fichas por tiempo que el
  cliente RECLAMA con botón), audiencia `segment` con `audienceFilter/Label`),
  **BonusStrategyConfig** + **StrategyEnrollment** (estrategia
  por voto de encuesta — APAGADA), **EncuestaVote/EncuestaFire** (motor encuesta —
  bonos apagados), **InactividadFire** (motor inactivos — APAGADO).
- **CashbackClaim** (2026-09-11) — reclamo del REEMBOLSO EN VIVO acumulativo
  (`docs/ESPEC-REEMBOLSO-1GIROX.md`). Índice único `userId+dateKey+seq` = candado
  del reclamo y fuente de la reference `vip-cbk-*`; `status` pending|credited (los
  pending cuentan como cobrado → cierran la carrera de doble click); `creditedAs`
  bonus|deposit. En `User`: `cashbackAnchorAt` / `cashbackCarryNet` (puede ser
  NEGATIVO) / `cashbackCarryGranted` = acumulador PLEGADO del neto de por vida
  (la API de stats admite 92 días por consulta). Ver §5.
- **DailyRouletteSpin** — 1 giro/día (índices únicos userId+dateKey y
  username+dateKey). Auto-crédito en 1girox; `credit_failed` → retry desde panel.
  **#188:** `prizeType` (cash | percent | none), `prizePct`, `rolloverX`; estados
  `percent_pending` / `percent_used` para los premios "% en la próxima carga", que
  quedan pendientes en `User.dailyRoulettePendingPct/Label/SpinId/At`.
- **Review** (1 por user, moderada), **OtpCode** (TTL 5 min, hash bcrypt, 3 intentos),
  **FbAdsWebhookQueue** (cola de reintentos al sistema externo fb-ads),
  **RefundClaim** (índice único userId+type+periodKey contra doble cobro),
  **FireStreak** (racha fueguito + premios pendientes), **Config** (key/value: cbu,
  hgcash, refundPercents, fireMilestones, `usernamePrefix` (#197), `outboundWebhooks`
  (#197, destinos con secreto cifrado), flags de migración one-shot, etc.),
  **OutboundWebhookQueue** (#197: cola persistente de webhooks salientes no entregados;
  `destId`, `payload` exacto que se firma, `attempts`, `nextRetryAt`),
  **Command** (comandos `/...` y mensajes automáticos `/sys_*`, `isSystem:true`).

## 3. Ciclo de request / autenticación / roles

- `authMiddleware` (server.js ~L2497): JWT del header `Authorization: Bearer` o de la
  cookie httpOnly `admin_api_session` (el panel usa cookie). Valida firma HS256, busca
  el User por `id` con select mínimo (`AUTH_USER_FIELDS` — ⚠️ si un chequeo nuevo
  necesita otro campo, sumarlo ahí), chequea isActive/isBlocked/`tokenVersion`.
  publisher_admin: lockdown contra `PUBLISHER_ADMIN_ALLOWED_PATHS`. mustChangePassword:
  solo deja pasar `MUST_CHANGE_PASSWORD_ALLOWED_PATHS` (admins se auto-limpian).
- Middlewares de rol: `adminMiddleware` (admin/depositor/withdrawer/comunidad),
  `depositorMiddleware` (admin/depositor/comunidad), `withdrawerMiddleware`
  (admin/withdrawer), `publisherAdminMiddleware`. Acciones sensibles re-chequean
  `req.user.role === 'admin'` explícito (patrón obligatorio — ver #80).
- **`src/middlewares/auth.js` es OTRO sistema de auth** (access 15m + refresh 7d,
  blacklist EN MEMORIA no compartida entre instancias) usado SOLO por las rutas de
  referidos. Lazy getters de JWT_SECRET (SSM carga después del require).
- Secrets: `loadSecretsFromSSM()` en el bootstrap async → NUNCA leer secrets al
  require; leerlos en runtime.
- Cookies admin: `admin_session` (Path=/adminprivado2026) + `admin_api_session`
  (Path=/api), 8h, SameSite=Strict. `GET /api/admin/me` revalida la cookie contra DB
  y devuelve un token fresco para Socket.IO.
- Rate limiting: `generalLimiter` 300/min (keyed por cookie de sesión admin o IP; en
  memoria), `authLimiter` 10/min y `sensitiveLimiter` 10/15min (Redis compartido con
  fallback a memoria — `RedisBackedRateStore`), `smsIpLimiter`/`bulkSmsIpLimiter`/
  `registerIpLimiter` (Redis INCR+EXPIRE con fallback), `platformSessionLimiter`
  (SSO al casino: 20 cada 5 min **por userId, no por IP** — con el CGNAT de las
  telefónicas argentinas limitar por IP dejaría barrios enteros compartiendo cupo;
  además protege el presupuesto de 60 req/min de la Partner API).
- Socket.IO (~L7488): `authenticate` revalida contra DB (isActive/isBlocked/
  tokenVersion). Rooms: `admins`, `user_<id>`, `chat_<id>`. Maps `connectedUsers`/
  `connectedAdmins`. Entrega con ack-timeout 3s → fallback push FCM (socket fantasma).

## 4. Integración 1girox (Partner API + panel de reportes)

Migración hecha el **2026-07-31**. Los archivos de JUGAYGANA (`jugaygana.js`,
`jugaygana-movements.js`, `src/services/jugayganaService.js`,
`jugayganaPublisherSessions.js`, `referralRevenueService.js`,
`jugayganaUserLinkService.js`) **siguen en el repo pero NINGÚN código los importa** —
server.js los sacó de sus requires (~L428 hay una lápida explicando dónde vivían).
Quedan sólo para poder revertir; se borran más adelante. **No los uses para nada nuevo.**

### 4.1 Los módulos vivos

| Módulo | Usa | Para qué |
|---|---|---|
| `src/services/giroxService.js` | server.js (`girox.*`), migración | **Cliente ÚNICO de la Partner API.** Altas (`createPlatformUser`, `syncUserToPlatform`), consulta (`getUserInfoByName`, `getUserBalance(WithRetry)`), credenciales (`validateCredentials`, `changeUserPassword`), SSO (`createSession`) y plata (`depositToUser`, `withdrawFromUser`, `creditUserBalance`, `creditGift`). Auth por header `X-Api-Key`. Rate limit + reintentos propios. **#227:** `creditPromo` (promocional suelto = bono wager, §4.5b), `setGiftKindResolver` + `giftFlow` en `creditGift`/`creditUserBalance` (regalos como wager) y `wager` en los saldos; `depositToUser` conserva `{ promoCode, noBonus }` del #226 sin uso. **Rollover GLOBAL (#184):** `setRolloverResolver(fn)` inyectado desde server.js; se aplica en los 3 puntos por donde pasa todo bono (`creditGift`, `creditUserBalance` con multiplier, `bonus_multiplier` de `depositToUser`) salvo `ignoreGlobalRollover:true`. |
| `src/services/giroxReportsService.js` | reembolsos, referidos (`giroxReports.*`) | **Netwin (GGR) por jugador y rango.** ⚠️ NO es la Partner API: habla con el PANEL `admin.1girox.com`. `getPlayerNetwinForDateRange`, `findPlayerIdByUsername`, `getPlayerInfoById`. |
| `src/services/giroxUserLinkService.js` | reembolsos, referidos | `resolveGiroxUserId(userId, username)` — lee `User.giroxUserId` y, si falta, lo backfillea al vuelo contra el panel (match EXACTO del nombre, doble verificación). |
| `src/services/giroxPublisherKeys.js` | publisher_admin create-user, panel | Alta de jugadores con la **API key de la campaña** (`Campaign.giroxApiKey`). `createUserAsPublisher`, `testKey`. `invalidateSession()` quedó como **no-op** (no hay sesiones que tirar). |
| `src/utils/periodRanges.js` | reembolsos | Rangos ayer/semana/mes en hora Argentina. Eran funciones de `jugaygana.js`; son PURAS y se movieron acá para que el cliente viejo se pueda borrar. **No tocar los strings de fecha: alimentan los `periodKey` de RefundClaim.** |
| `scripts/migrate-users-to-girox.js` | one-shot manual | Migración de la base de usuarios (ver §4.7). |

### 4.2 Qué DESAPARECIÓ (el doc viejo insistía con estas cosas)

- ❌ **Los ×100 de centavos.** 1girox trabaja en **PESOS** (admite 2 decimales).
  Multiplicar por 100 en cualquier lado sería cargar 100 veces de más.
- ❌ **Las 4 sesiones independientes / `ensureSession` / mutex de login / pool por
  publicista.** No hay login: la auth es un header `X-Api-Key` fijo. No hay token que
  venza ni sesión que invalidar → un cambio de key desde el panel tiene efecto
  inmediato en TODAS las instancias (con JUGAYGANA cada instancia de EB cacheaba su
  propio pool y sólo se invalidaba la que atendía el PUT: era un bug real).
- ❌ **El HTML de Cloudflare.** La Partner API responde JSON siempre (se pide con
  `Accept: application/json`). Ya no hace falta `isHtmlBlocked()` ni el tri-estado
  found/not_found/error de `lookupUserOrError`. **Ojo:** el PANEL de reportes SÍ está
  detrás de Cloudflare y su cliente conserva la detección de HTML.
- ❌ **`jugayganaUserId` como llave de las operaciones de plata.** Todo va por
  `username`. El ID numérico ahora sólo existe para los REPORTES (ver §4.6).

### 4.3 Rate limit — 60 req/min **POR API KEY** (2026-08-19) ⚠️ y POR INSTANCIA

La Partner API permite **60 requests por minuto POR API KEY** (confirmado por su
soporte; a pedido suben keys puntuales a 180) y devuelve 429 al pasarse. Desde
2026-08-19 el limitador local de `giroxService` es **por key ("carril")**, no una
ventana única: la master, cada key de consultas y cada key de publicista esperan
su propio cupo. Techos locales:

- **Master** (o sin key): `GIROX_MAX_RPM` (default 55).
- **Keys de publicista**: `GIROX_PUBLISHER_MAX_RPM` (default **30** — NO heredan
  el de la master, que puede tener el límite subido) + overrides por key con
  `GIROX_PUBLISHER_KEY_RPM=pk_x:90,...`.
- **Keys de consultas** (`GIROX_API_KEY_CONSULTAS=pk_a:90,pk_b:30`): sufijo
  `:rpm` propio; sin sufijo → `GIROX_MAX_RPM`. Son keys del MISMO agente que la
  master; las lecturas puras (`getPlayerStats`, batch del grupo master —
  `readOnly:true` en `_request`) firman con la que tenga más lugar libre. Nunca
  reemplazan la key de un publicista (es la única que ve a SUS jugadores).

Además hay **POOL de keys del MISMO publicista** (`Campaign.giroxApiKeysExtra`):
el resolver devuelve `[principal, ...extras]` y `_pickPublisherKey` elige la de
más lugar libre — **UNA vez por operación, antes del loop de reintentos** (la
reference no cambia entre reintentos). N keys = N×60/min de cupo. Se gestiona
desde el panel (campo multi-key coma-separado que SUMA al pool + endpoints
`pool-status`/`pool-remove`, solo admin).

Y hay **cache + coalescing de lecturas** (la causa raíz del lag nocturno era el
poll de saldo cada 30s × usuarios online del mismo publicista): jugador
`GIROX_PLAYER_CACHE_MS` (8s), netwin `GIROX_STATS_CACHE_MS` (90s), solo éxitos.
⚠️ REGLAS DE PLATA: tras cada operación de plata se invalida el cache del
usuario (con guard anti-race por timestamp contra lecturas en vuelo), y toda
DECISIÓN de plata pasa `{fresh:true}` (guards bono-sobre-bono, anti-fantasma
del retiro, claims de reembolso). Las lecturas de display van cacheadas. El
poll del front bajó a 90s (el socket `balance_updated` sigue instantáneo).

⚠️ **El limitador sigue siendo POR PROCESO.** En AWS EB con N instancias el
techo real por key es N×techo_local → criterio: **techo local = límite de la
key en la plataforma ÷ N instancias**. El 429 igual se reintenta respetando
`Retry-After`. El boot loguea la radiografía `[girox] config:` (a stdout, que
sí entra en los logs de EB — los warns del limitador también se espejan a
console desde 2026-08-19).

La misma cuota la comparte el script de migración: mientras corre, producción
sigue pidiendo saldos, cargas y retiros contra el mismo cupo de la master.

### 4.4 Idempotencia por `reference` — LA REGLA DE ORO

Cada operación de plata (deposit / withdraw / bonus) lleva una `reference` de hasta
**100 caracteres** que es su llave de idempotencia. Si se repite, 1girox NO vuelve a
mover plata: responde `duplicate:true` con los datos de la operación original.

**Regla de oro: ante timeout o error de red, reintentar SIEMPRE con la MISMA
reference.** Nunca generar una nueva para el mismo pago.

Una reference mal elegida rompe plata **en las dos direcciones**:
- Si **se repite entre operaciones distintas** → la segunda vuelve `duplicate:true` y
  el cliente **NO cobra** (parece exitosa: hay que mirar el flag).
- Si **cambia entre reintentos del mismo pago** → se paga **dos veces**.

Corolario: la reference tiene que salir de algo **estable y persistido** (un id de
Transaction generado ANTES de llamar, el periodKey del reembolso, el id del movimiento
bancario). `giroxService` genera una al vuelo si no se le pasa ninguna, pero **loguea
un warning**: eso cubre sólo los reintentos internos de esa llamada, no un reintento
del usuario o del agente.

Prefijos en uso hoy:

| Prefijo | Flujo | De dónde sale |
|---|---|---|
| `vip-dep-<txId>` | Carga manual del agente | uuid generado antes de llamar y reusado como `Transaction.id` |
| `vip-depbonus-<txId>` | Bonificación de esa misma carga | ídem (Transaction del bonus) |
| `vip-wd-<txId>` | Retiro manual del agente | ídem |
| `vip-sdep-<uuid>` | `POST /api/movements/deposit` (self-service) | uuid al vuelo |
| `vip-swd-<uuid>` | `POST /api/movements/withdraw` (self-service) | uuid al vuelo ⚠️ sin persistir: no protege contra un reintento del cliente |
| `vip-bonus-<txId>` | Bono manual desde el panel | uuid reusado como Transaction.id |
| `vip-rf-<periodKey>-<userId>` | Reembolsos | **derivada del PERÍODO, no del RefundClaim.id** (ver abajo) |
| `vip-hg-<coelsa\|movementId>` | Auto-carga del banco (hgcash **y Finpro**, #219: el movimiento de Finpro entra al mismo `hgcashAutoCarga`) | identificador del MOVIMIENTO bancario (el mismo `chargeKey` del candado) |
| `vip-depwager-<txId>` | #227 PROMOCIONAL SUELTO (bono wager) de una carga manual: la suma de los bonos de esa carga que van como wager | el mismo uuid de la Transaction del depósito |
| `vip-hgw-<coelsa\|movementId>` | #227 Ídem para la carga del banco (hgcash/Finpro, auto o asignada) | el mismo identificador del movimiento que usa `vip-hg-*` |
| `vip-depbonus-<txId>` / `vip-hgb-<coelsa\|movementId>` | #227 Bono NORMAL de RESPALDO cuando 1girox rechazó el promocional de esa carga (solo con `fallback 'normal'`) | ídem |
| `vip-roulette-<spinId>` | Premio de ruleta | id del DailyRouletteSpin |
| `vip-fire-<userId>-d<día>-<fecha>` | Premio de fueguito | userId + hito + día ART |
| `vip-install-<userId>` | Bono instalación $5.000 | userId (una sola vez en la vida) |
| `vip-payout-<payoutId>` | Débito al confirmar un retiro | PendingPayout.id |
| `vip-payoutref-<payoutId>` (+ `-chips-` / `-bonus-`) | Devolución de retiro rechazado | PendingPayout.id |
| `vip-refcom-<payoutId>` | Comisión de referidos | ReferralPayout.id (uuid persistido en Mongo ANTES de llamar; si un intento anterior quedó pending/failed se REUSA el documento ⇒ misma reference) |
| `vip-lvl-<userId>-<idx>` | Bono por alcanzar un nivel VIP | userId + índice del nivel (cada nivel se paga UNA vez en la vida; por eso NO se pueden reordenar los idx de vipLevels.js) |
| `vip-rake-<fromDateStr>-<userId>` | Rakeback semanal VIP | lunes de la semana reclamada + userId (derivada del PERÍODO, igual que los reembolsos y por el mismo motivo) |
| `vip-welcome-<userId>` | Bono sorpresa del código de bienvenida (tipo cash) | userId (uno por cuenta para siempre, como el de instalación) |
| `vip-nbatch-<batchId>-<userId>` | Regalo de fichas de un lote de notificaciones | id del NotifBatch + userId (uno por lote por usuario — los reintentos del motor o del canje jamás pagan dos veces) |
| `vip-srt-<sorteo>-<período>-<x|mAAAA-MM-DD>-<userId>` | Premio en plata de un sorteo (SORTEO EXTRA `x` / quincenal `m<fecha>`) (#243) | `sorteosRules.prizeRef`: sorteo + período + tipo + ganador. Fija por premio: reintento, doble click o dos admins ⇒ `duplicate`. La Transaction local lleva id `srt-<reference>` |
| `vip-cbk-<userId>-<YYYY-MM-DD>-<seq>` | Reembolso EN VIVO acumulativo | userId + día ART + `seq` del índice único de CashbackClaim: si el crédito falla se borra el doc y el reintento reusa el MISMO seq → misma reference → `duplicate:true` |

⚠️ **Por qué la del reembolso sale del período y no del id del claim** (`_refundReference`,
server.js ~L6086): si la acreditación falla, el handler BORRA el RefundClaim para que el
usuario pueda reintentar, y el reintento genera un id nuevo. Con una reference derivada
de ese id, un fallo FALSO (se acreditó pero se perdió la respuesta por timeout) pagaría
DOS VECES. Derivándola del `periodKey` (que ya es único por usuario+tipo+período), el
reintento manda la misma reference y la plataforma responde `duplicate:true`.

### 4.5 Rollover y bonos ACTIVOS en la plataforma

1girox tiene el feature "Rollover y Bonos" **activo**. Consecuencias:

- **Los retiros se validan contra `wagering.available`, NO contra `balance`.** El
  jugador puede tener saldo que todavía no puede retirar (objetivo de apuestas
  pendiente). `getUserBalance` devuelve `balance`, `available`, `locked`, `bonusLocked`.
  Validar contra `balance` ⇒ la plataforma rechaza con `rollover_locked` y queda un
  retiro colgado en el panel. El confirm de payouts (~L12898) ya usa `available`.
- **Regalos = BONO 0 "regalo directo" (2026-09-07; Partner API v1.10+, manual v1.15
  §2.9/§2.12).** `creditUserBalance(username, amount, reference)` SIN `multiplier`
  va por `POST /players/{username}/bonus` con `multiplier: 0`: la plata queda
  disponible/RETIRABLE al instante, **no pasa por el reclamo** ("el bono 0 nunca
  pasa por el claim: se acredita directo") y **no pisa el bono en curso**. En el
  ledger figura `type: "bonus"` → en el panel de 1girox se ve como **Bono**, no como
  Carga. Lo usan: reembolsos (`vip-rf-*`), ruleta (`vip-roulette-*`), rakeback
  (`vip-rake-*`), bono de nivel VIP (`vip-lvl-*`), comisiones de referidos
  (`vip-refcom-*`), fueguito con rollover 0 y la parte "bonus" de la devolución de
  un retiro rechazado (`vip-payoutref-bonus-*`).
  - **Precheck** contra `GET /config` (cacheado 10 min): `bonus.enabled`,
    `bonus.standalone_enabled`, `0 ∈ bonus.multipliers` y `fixed_min ≤ monto ≤
    fixed_max` (config real del owner: min 2 / max 1.000.000 → un reembolso de $1
    va por depósito). Si no pasa → **depósito libre con la MISMA reference** (log
    info). Si el precheck pasa pero la plataforma responde `feature_disabled`,
    `bonus_out_of_range`, un 422 de validación o `player_not_found` → mismo
    fallback (en un 422 no se mueve plata, reusar la reference es seguro). Errores
    transitorios (red/429/5xx) NO caen al depósito: se devuelven para que el caller
    reintente con la misma reference. El resultado trae `creditedAs:
    'bonus'|'deposit'`.
  - **Cinturón:** si la respuesta trajera el regalo "a reclamar" (`requirement_id`
    presente en `claimable`), se reclama SÓLO ese requirement — nunca claim-all
    (decisión del owner #162: no auto-reclamar el regalito que el cliente ya tenía).
  - **Kill switch sin deploy:** `GIROX_GIFT_AS_BONUS=0` → todo vuelve a depósito
    libre (comportamiento hasta 2026-09-07). La radiografía de boot `[girox]
    config:` y `GET /api/admin/girox/health` (`regalosComoBono`) muestran el modo.
  🪦 Entre la v1.7 (2026-07-31) y la v1.10 (2026-08-03) el bono 0 SÍ quedaba "a
  reclamar"; por eso hasta el 2026-09-07 todos los regalos iban por `/deposit` y
  figuraban como "Carga" (reclamo del owner con captura del panel).
- **ROLLOVER GLOBAL de bonos (2026-09-16, #184, espec §A):** `Config[
  'bonusRolloverGlobal'] = { enabled, x }` (default ENCENDIDO x3; opciones 0/2/3/5/10;
  card "🎯 Rollover GLOBAL de bonos" del panel, solo admin general). Mientras está
  encendido, TODOS los bonos/regalos salen con ese rollover y los individuales de cada
  flujo se ignoran (bonus del agente, Bonificación, código de bienvenida, lotes,
  fueguito, reembolso en vivo, reembolsos, rakeback, nivel VIP, ruleta). Apagado =
  cada flujo con el suyo (sin migración). `getGlobalBonusRollover()` valida `x`
  contra `bonus.multipliers` de la cuenta y usa el permitido más cercano hacia ARRIBA
  (`effective`, `snapped`). El owner pidió x3 habilitado en la cuenta (2026-09-16), así
  que el efectivo es x3; si alguna vez la plataforma lo quita, el panel avisa y usa x5.
  Se aplica en el CLIENTE (`giroxService`, resolver inyectado), no en los endpoints:
  `creditGift` (regalo como bono con rollover; con x0 = bono 0 de siempre; guard de
  bono activo > $50 y fallback a depósito con multiplier), `creditUserBalance` con
  `multiplier` y `depositToUser` cuando lleva `bonus_amount/bonus_percent`.
  **Excluidos:** comisiones de referidos y devolución de retiro rechazado
  (`ignoreGlobalRollover:true`). Lo que se le DICE al cliente (fueguito, reembolso en
  vivo, código de bienvenida, lotes) usa `applyGlobalRollover(valorDelFlujo)` para
  coincidir con lo acreditado; el cliente además devuelve `rolloverApplied`.
- **Regalo a un jugador con bono activo = UNIFICAR (#237, default):** `creditGift` con `fallback:'merge'` otorga `/bonus` por
  `bonus_locked + regalo` con el rollover vigente (1girox cancela el resto del viejo). Devuelve `mergedOld`, `mergedTotal`, `giftAmount`;
  el caller sigue registrando SOLO el regalo y agrega `metadata.mergedBonus` (`_giftMeta` o a mano). Control por saldo de la respuesta →
  `setGiftMergeAnomalyHook` apaga el modo. Un mensaje al cliente con el objetivo de apuesta usa `mergedTotal || monto`.
  Lo que sigue (#236) describe los otros dos modos.
- **Regalo que NO puede salir como bono con rollover (#236):** si el guard de bono activo, el multiplicador o un 422 lo impiden,
  `creditGift` ya NO cae a depósito por defecto: llama a `_creditDirectGift` (bono 0, figura como Bono, misma reference) y devuelve
  `rolloverApplied:0` + `fallbackReason`. `Config['bonusRolloverGlobal'].fallback` = `'bonus0'` (default) | `'deposit'` (depósito con
  multiplier, figura como Carga) — resolver `girox.setGiftFallbackResolver`. Todo regalo que igual salga por depósito tiene que quedar
  con `metadata.creditedAs:'deposit'` en su Transaction (`_giftMeta(result)`): lo suma `summary.giftsAsDeposit` del panel de
  Transacciones para el cierre. Quien le diga al cliente el rollover de un regalo usa `result.rolloverApplied`, no el del flujo.
- **`opts.multiplier` EXPLÍCITO** (incluido 0) = `/bonus` ESTRICTO, sin fallback: un
  `bonus_out_of_range` se devuelve como error (botón Bonificación del panel, welcome
  code cash, lotes con regalo). Con multiplier >0 el bono queda bloqueado hasta
  apostar amount × multiplier, con `claim_required` puede quedar "a reclamar" (los
  callers hacen `claimPendingBonus`) y ⚠️ **PISA un bono activo previo** ("bono
  sobre bono": se debita lo que quedaba del viejo).
- **FUEGUITO (2026-09-07, `_creditFireReward` en server.js):** con rollover >0
  (Config['fireRolloverMultiplier'], default 5, editable en el panel — validado
  contra `bonus.multipliers`) el premio va por **`/bonus` con ese multiplier** →
  figura como BONO, jugable ya, retirable tras apostar multiplier × premio; con
  `claim_required` el jugador lo libera tocando el regalito del casino al
  completar el objetivo. Guard: si el jugador YA tiene bono activo
  (`bonus_locked + claimable > 0`, lectura fresh) — o el bono suelto está apagado,
  el multiplier no está permitido o el monto sale de fixed_min/max — cae al
  **depósito CON `multiplier`** de antes (mismo candado, figura como Carga, warn
  en logs) para no PISAR el bono en curso. Con rollover 0 = regalo directo (bono
  0). Misma reference `vip-fire-*` en todas las ramas. El viejo requisito de
  cargas (milestone.requireDeposits) ya NO se chequea (campos ignorados).
- **Devolución de retiro rechazado** (`vip-payoutref-*`) sigue siendo DEPÓSITO a
  propósito: no es un regalo, es plata real que vuelve (decisión 2026-09-07).
- `depositToUser` acepta `wagering` opcional (`multiplier`, `bonus_percent`,
  `bonus_amount`, `bonus_multiplier`). Caso raro documentado: la carga se acredita pero
  el bono falla (`wagering.bonus.status === 'failed'`) → se marca `bonusFailed` y se
  loguea en ERROR. **No reintentar el depósito completo** (la reference devolvería
  duplicate): escalar a soporte de 1girox.

### 4.5b Bono WAGER = saldo promocional (#226→#227, 2026-11-13; probado EN VIVO; documentado en el manual v1.20 `docs/PARTNER-APIv1.20.pdf` §2.8, §2.8.1 y §2.9.1)

> **Manual v1.20 (#228, leído el 2026-11-13) — qué confirma y qué agrega:** `POST /players/{u}/promo` es oficial (v1.19, §2.9.1): 422
> `wager_out_of_range` si supera `wager.api_max`, 502 `wallet_error` = NO consumió la reference (reintentar con la misma; el cliente ya trata
> todo 5xx como transitorio). **Motor unificado (§2.8.1):** en `POST /deposit` el monto de `bonus_*` / `wager_*` se respeta pero el TIPO lo
> decide el agente del jugador en 1girox ("solo Pulse" ⇒ todo sale wager; cualquier otro ⇒ todo sale bono real); `/promo` y `/bonus` "por
> ahora" NO se convierten ⇒ el diseño del #227 (wager siempre por `/promo`) es el que el manual recomienda. Campos nuevos, solo en unificado:
> `GET /config.bonus_engine` y `player.bonus_mode` (`'wager'|'bonus'`, expuesto como `bonusMode` en `getUserInfoByName`). Si con el motor
> unificado un bono NORMAL adjunto sale como promocional, `depositToUser` devuelve `bonusAsWager` y lo deja en el log (hoy la contabilidad
> local lo sigue anotando como bono real: con el motor en "clásico", que es como está el sitio, no ocurre). El manual se contradice sobre
> dónde convierte el wager ("solo con Atomic" en §2.8 vs "solo Pulse" en §2.8.1): el panel de 1girox dice Pulse.
>
> **Cómo se JUEGA el wager (#229, probado jugando el 2026-11-13 con un jugador de prueba, juego del agregador `atomic`):** (1) el juego
> muestra UN saldo = real + promocional; (2) cada apuesta gasta primero el REAL y completa con promocional (puede mezclar); (3) en CADA
> apuesta —aunque se pague entera con real— el 5% de lo apostado pasa de promocional a real mientras quede promocional; (4) el PREMIO se
> reparte en proporción a con qué se pagó la apuesta (pagada con promocional ⇒ el premio vuelve al promocional); (5) un RETIRO por la
> Partner API (`POST /withdraw`, cualquier monto) BORRA todo el promocional al instante (744,20 → 0 retirando $1,40).

- **Qué es:** plata FICTICIA de la casa en un balde aparte (`player.wager`). No sale del saldo del agente,
  no suma al `balance`, no es retirable ni lleva rollover; se juega después del saldo real (solo juegos de
  Pulse) y se convierte en real de a 5% de lo apostado por ronda. Se ACUMULA (no se pisa). Al aprobar un
  retiro el jugador pierde el bono activo y todo el promocional (opción del sitio). El `netwin` de `/stats`
  viene neto de lo jugado con wager.
- **`GET /config`** trae `bonus_engine: 'classic'|'unified'` y `wager { enabled, api_enabled, api_max }`
  (`api_enabled` = "La Partner API también puede cargar promocional"; `api_max` 0 = sin tope por operación).
- **Cómo se otorga — `girox.creditPromo(username, amount, reference, description)`** =
  `POST /players/{u}/promo`: responde `{ duplicate, operation{ type:'promo', ledger_id:null,
  wager_ledger_id }, wager:<saldo promocional total>, promo_bonus{ status:'ok', amount, source:'partner' } }`;
  el reintento con la misma reference devuelve `duplicate:true` con el mismo detalle. Funciona igual con el
  motor "clásico" y "unificado". `success` solo si `promo_bonus.status === 'ok'`; devuelve `creditedAs
  'wager'`, `wagerAmount`, `wagerBalance`, `rolloverApplied 0`.
- **⚠️ Lo que NO se usa:** `wager_percent` / `wager_amount` adentro de `POST /deposit` existen, pero con el
  motor "unificado" la plataforma los convierte en BONO REAL con multiplier 0 (retirable al instante) y los
  suma a `bonus_amount`; solo en "clásico" dan wager. El motor es una opción GLOBAL del sitio que cualquier
  admin puede cambiar → usar esos campos podría regalar plata real. El promocional suelto no tiene ese riesgo.
  Los códigos promocionales del manual (`promo_code`, primera versión #226) también quedaron sin uso.
- **Config `Config['bonusKind']`** (`getBonusKindConfig()`, sin cache; pura en `src/utils/bonusKind.js`):
  `{ enabled, fallback 'normal'|'skip', flows{…} }`. `DEPOSIT_FLOWS` = install, publisher, roulette, story,
  lote; `GIFT_FLOWS` = refund, cashback, roulette_cash, fire, rakeback, vip_levelup, lote_fichas,
  welcome_code, manual_bonus. Default apagado y todo normal. Endpoints `GET /api/admin/bonus-kind` (staff;
  `depositFlows`, `giftFlows`, `platform`, `platformWarnings`), `POST` y `POST /check` (admin).
- **En la carga** (`/api/admin/deposit` y `hgcashAutoCarga`): `_wagerPlanFor(user, items)` → `null` (todo
  normal: camino de siempre) o `{cfg, plan{wagerItems, wagerTotal, normalItems, normalTotal}}`. El depósito
  viaja con `bonus_amount = normalTotal` (o sin bono) y después `_wagerAfterDeposit` (nunca tira) acredita
  UN promocional por `wagerTotal` (§4.4). Rechazo 4xx + `fallback 'normal'` → bono normal de respaldo aparte
  (`girox.creditGift`) y se suma a `bonus` / `_hgBonusApplied`; transitorio → un reintento con la misma
  reference y, si sigue, queda pendiente SIN respaldo. `_settlePendingBonuses(…, { kinds, wager:[{kind,
  amount}] })` marca SOLO lo entregado. Lote automático: se settlea con $0 de bono real si salió como wager,
  o se revierte si no se entregó nada. El agente lo elige con `bonusKind:'wager'` (su `bonus` sale como
  promocional; sin respaldo automático).
- **En un regalo sin carga:** el caller pasa `giftFlow` en las opts de `creditGift` / `creditUserBalance`;
  `giroxService._tryGiftAsWager` consulta el resolver inyectado (`girox.setGiftKindResolver`) y, si ese
  flujo va como wager, llama `creditPromo` con la MISMA reference del regalo. OK → devuelve el resultado
  con `creditedAs 'wager'`; rechazo 4xx + fallback normal → sigue por el bono normal (misma reference: el
  4xx no movió nada); transitorio o fallback `skip` → devuelve el error (el caller libera su reserva). Los
  mensajes al cliente usan `_giftNote(r)` (= `/sys_wager_gift_note` si fue wager, si no la nota del rollover).

### 4.6 Stats por jugador — netwin y apostado (Partner API v1.8/v1.9)

**Actualizado 2026-08-03.** Desde la v1.8/v1.9 (2026-07-31, WORKLOG #101) los stats
salen de la MISMA Partner API, con la misma `X-Api-Key` y por **username**:

- `GET /players/{username}/stats?from&to` → `girox.getPlayerStats()`.
- `POST /players/stats/batch` (hasta **100 usuarios** por request) →
  `girox.getPlayersStatsBatch()`. Es lo que hace viables los referidos y el motor
  VIP sin comerse el cupo de 60 req/min.
- Devuelven `totals` + `categories.casino/sports`, cada uno con `bets_count`,
  **`wagered` (apostado)**, `payout` y `netwin` — todo en **PESOS**.
- ⚠️ `netwin` POSITIVO = el jugador PERDIÓ (base del reembolso); negativo = ganó.
- **Bloque `bonus`** (soporte 1girox 2026-09-10, sección 2.10 del manual
  actualizado): `bonus.granted` = bono OTORGADO al jugador en el rango,
  `bonus.still_locked` = cuánto sigue con rollover. A nivel jugador, no por
  categoría. `getPlayerStats`/batch lo exponen como `bonusGranted` /
  `bonusStillLocked` (0 si la API no lo manda). Es el dato oficial para reembolsar
  sobre plata REAL (`netwin − granted`). NO existe "qué parte de cada apuesta fue
  bono": el bono entra al saldo unificado. Diagnóstico: `GET /api/admin/girox/
  stats-raw?username=X&days=30` (solo admin general, respuesta cruda).
- Rango **máximo 92 días** por consulta, evaluado en **hora argentina** del lado de
  la plataforma (`formatStatsDate` ancla a -03:00).
- **Sólo CASINO** por decisión del owner (2026-07-31): reembolsos y comisiones usan
  `casinoNetwin` (`GIROX_NETWIN_SCOPE=total` incluiría sports); el motor VIP usa
  `categories.casino.wagered` (`VIP_WAGER_SCOPE=total` ídem).
- El `not_found` del batch mezcla "no existe" y "no es tuyo" a propósito (lo aclara
  el manual): se trata igual — sin stats.

**La comisión de referidos no viene del proveedor:** 1girox devuelve todos los campos
`commission` en 0, así que la tasa es NUESTRA: `GIROX_REFERRAL_COMMISSION_PCT`
(default **8%** del netwin = owner-revenue), y sobre eso va la tasa del referidor.

**`giroxUserId`** — el propio `stats` devuelve el ID numérico del jugador y los flujos
lo persisten "gratis" (update condicional sólo si estaba vacío). Ya NO bloquea nada:
todo va por username.

🪦 **Lo que había acá antes:** `giroxReportsService.js` scrapeaba el panel
`admin.1girox.com` con un Bearer de sesión auto-renovable (base64+deflate) y el ID se
buscaba con `POST /users/fetch` (LIKE ambiguo). Era el punto más frágil de toda la
integración. **ELIMINADO el 2026-07-31** junto con `GIROX_ADMIN_USER/PASS/TOKEN`,
`GIROX_ADMIN_BASE_URL` y `GIROX_AGENT_USER_ID`.

### 4.7 Migración de la base (`scripts/migrate-users-to-girox.js`)

- **Dry-run por default**: sin flags no escribe nada (ni en Mongo ni en 1girox); para
  escribir hay que pasar `--execute`. Un argumento desconocido ABORTA. Otros flags:
  `--limit=N`, `--username=xxx`, `--retry-errors`.
- **Throttling**: cada usuario consume hasta 3 llamadas (existe? + alta + búsqueda del
  ID). Default `GIROX_MIGRATION_DELAY_MS=2500` (~24 usuarios/min). Si aparecen 429,
  **SUBIR** el delay: la cuota es compartida con producción.
- **Reanudable e idempotente**: el estado vive en Mongo (`giroxSyncStatus` /
  `giroxUserId`), no en un archivo. Los `synced`/`linked` con ID se saltean; a los que
  tienen cuenta pero les faltó el ID sólo se les reintenta el ID.
- **Las contraseñas NO se migran**: las locales son bcrypt, irrecuperables por diseño.
  Cada cuenta se crea en 1girox con una clave random fuerte que no se guarda en ningún
  lado, y el usuario queda con `giroxPasswordSynced:false`. No deja a nadie afuera: al
  casino se entra por SSO. La clave real se replica en el próximo login o cambio de
  contraseña en VIPCARGAS (server.js ~L3614) y ahí pasa a `true`.
- **No toca `jugaygana*`**: se conservan para revertir.
- Usernames válidos en 1girox: **3-18 caracteres, sólo `[A-Za-z0-9_]`**. Los que no
  pasan quedan en `giroxSyncStatus:'invalid_username'` y necesitan decisión manual.

### 4.8 Variables de entorno

Todas **lazy**: se leen en runtime, NUNCA en el `require()` (SSM carga después) —
por eso `giroxService`/`giroxReportsService`/`giroxPublisherKeys` usan getters y
construyen el cliente HTTP on-demand. Congelarlas en una const de módulo es el bug que
tenían los 4 clientes viejos.

| Variable | Default | Para qué |
|---|---|---|
| `GIROX_API_URL` | — | Base de la Partner API, sin barra final (ej. `https://api.1girox.com/api/v1`) |
| `GIROX_API_KEY` | — | Header `X-Api-Key` de la cuenta MASTER (`pk_...`). **SSM, nunca en el repo** |
| `GIROX_PLAY_URL` | `https://1girox.com` | Sitio del jugador (fallback si el SSO falla) |
| `GIROX_NETWIN_SCOPE` | `casino` | `casino` \| `total` (incluiría sports) en reembolsos/comisiones |
| `GIROX_MAX_RPM` | `55` | Techo local de requests/min **por instancia** |
| `GIROX_REFERRAL_COMMISSION_PCT` | `8` | % de netwin que es owner-revenue (el proveedor ya no la informa) |
| `VIP_USD_ARS_RATE` | `1500` | Tasa USD→ARS de los umbrales VIP (los umbrales de Stake están en USD) |
| `VIP_WAGER_SCOPE` | `casino` | Qué apostado suma para el nivel (`casino` \| `total`) |
| `VIP_WAGER_EPOCH` | `2026-07` | Primer mes que se acumula (cuando arrancó 1girox) |
| `VIP_ACTIVE_DAYS` | `3` | Días de `lastLogin` que definen "activo" para el tick de 30 min |
| `REFUND_CLAIM_STATS_TIMEOUT_MS` | `35000` | UN intento de lectura del período al COBRAR un reembolso (5–40 s, cola ≤ 5 s: lectura + crédito antes del corte de 60 s de nginx). La pantalla usa la última lectura buena al instante y una lectura larga de fondo (#249) |
| `VIP_STATS_TIMEOUT_MS` | `35000` | Espera de las lecturas de stats del VIP (lectura PARCIAL: un grupo cortado no tira la tanda, #248) |
| `GIROX_API_KEY_CONSULTAS` | — | Pool de keys SOLO-LECTURA coma-separadas, sufijo `:rpm` opcional (§4.3) |
| `GIROX_PUBLISHER_MAX_RPM` | `30` | Techo local por instancia de las keys de publicista |
| `GIROX_PUBLISHER_KEY_RPM` | — | Overrides `pk_x:rpm` por key de publicista puntual |
| `GIROX_PLAYER_CACHE_MS` | `8000` | TTL del cache de lectura de jugador/saldo |
| `GIROX_STATS_CACHE_MS` | `90000` | TTL del cache de netwin (status de reembolso) |
| `LANDING_SIGNUP_MAX_PER_IP_HOUR` | `8` | Límite de altas por landing por IP/hora (§4.10) |
| `LANDING_SIGNUP_DISABLED` | — | `true` = apaga el alta por landing (410) |
| `SSM_SKIP_KEYS` | — | Claves que SSM NO pisa (solo entornos clon; `loadSecrets.js`) |
| `META_PIXEL_ID_2` / `META_CAPI_ACCESS_TOKEN_2` / `META_TEST_EVENT_CODE_2` | — | 2º pixel CAPI del partner de tracking (mismo `event_id`, envío en paralelo) |
| `META_PIXEL_PUBLISHER_2..9` / `META_PIXEL_CAPIONLY_2..9` | — | #198: a qué campañas expone la landing externa el pixel `META_PIXEL_ID_i` en el NAVEGADOR (`GET /api/meta-pixel-id?c=CODE` → `metaCapi.pixelIdsForCampaign`): coma-separado de publicistas y/o códigos, `*` = todas; sin asignar o `CAPIONLY=1` → solo CAPI, invisible. El pixel propio `META_PIXEL_ID` nunca va a la landing |
| `GIROX_GIFT_AS_BONUS` | (on) | `0`/`false`/`off` = los regalos vuelven a depósito libre en vez de bono 0 (§4.5). Kill switch sin deploy |
| `TELEGRAM_ALERT_BOT_TOKEN` / `TELEGRAM_ALERT_CHAT_ID` | — | Bot + grupo de Telegram para las BAJADAS y el CIERRE DIARIO del banco (#183, `src/services/telegramAlertService.js`). Sin ambos, no se manda nada |

Opcionales/afinado: `GIROX_TIMEOUT_MS` (20000) y las `GIROX_MIGRATION_*` del script.

**Finpro (#217, todas de respaldo: el PANEL manda — `Config['finproAccounts']` desde el #230, antes `Config['finproCredentials']`):**
`FINPRO_API_KEY` / `FINPRO_API_SECRET` (headers `X-API-Key`/`X-API-Secret`), `FINPRO_API_URL`
(default `https://mw-dev.finpro.com.ar` = host de **DESARROLLO** de la doc; el de producción
no está documentado → cargarlo en el panel cuando Finpro lo informe; el panel avisa en rojo si
la URL contiene dev/sandbox/test/staging), `FINPRO_BANK_ID` (default `creedence`), `FINPRO_ACCOUNT`
(n° de cuenta interno, para el saldo), `FINPRO_FROM_CVU` (nuestro CVU: origen de retiros /
destino de cargas), `FINPRO_EXTRA_CVUS` (#220: otros CVUs nuestros del mismo Cliente API, coma),
`FINPRO_WEBHOOK_SECRET` (#220: secreto de firma de los webhooks; el panel manda),
`FINPRO_WEBHOOK_MAX_AGE_SEC` (ventana del timestamp de la firma, default 300; 0 = sin ventana),
`FINPRO_TIMEOUT_MS` (20000).
🪦 `GIROX_ADMIN_*` y `GIROX_AGENT_USER_ID` se fueron con el scraping del panel (#101).

Si falta la config, el arranque lo grita por consola: `girox.isEnabled()` se chequea
en el bootstrap (y `GET /api/admin/girox/health` es el diagnóstico completo).

### 4.9 Login único (SSO) — el botón CASINO

`POST /api/platform/session` (alias histórico `POST /api/auth/platform-login`,
mismo handler, ~L4250) → `girox.createSession(username)` →
`POST /players/{username}/session` de 1girox → **`redirect_url` con un código de UN
SOLO USO que vence a los 60 segundos**. No se cachea ni se persiste; el front redirige
apenas lo recibe. **No se le pide la contraseña al usuario**: ya está autenticado en
VIPCARGAS con su JWT, y el cliente nunca más necesita conocer su clave del casino.

- ⚠️ **Trampa del bloqueador de pop-ups** (`VIP.ui.enterCasino`, `public/js/ui.js`): el
  link viene de un fetch asíncrono y los navegadores —sobre todo en mobile— bloquean
  `window.open` fuera del gesto del usuario. Por eso **la pestaña se abre PRIMERO,
  vacía** (con un "🎰 Entrando al casino…"), y recién después se le cambia la URL. Si
  igual la bloquearon, se navega en la pestaña actual. Si el SSO falla, se cierra la
  pestaña y se cae al modal de acceso manual. Hay guard anti-doble-click
  (`_casinoOpening`). **No mover el `window.open` después del `await`.**
- **Auto-reparación**: si 1girox responde `player_not_found` (usuario que el script de
  migración no alcanzó, o creado mientras la migración corría), el backend lo crea al
  vuelo con una contraseña random, actualiza `giroxSyncStatus` y reintenta UNA vez.

### 4.10 Alta por LANDING externa (2026-08-19; landing nueva + `ir=creds` #198)

**Carpeta `landing/` (#198, 2026-10-19 → #225, 2026-11-03):** `index.html` tiene el DISEÑO de la
landing de PICACOMPARTIDO (servicios plegables, plataforma única 1GIROX, carrusel de juegos
`img/games/`, barra de progreso) adaptado a esta página = carga MANUAL con agente 24 hs; los %
que muestra (reembolso máximo por rango, referidos, bono por instalar la app sólo si está activo,
ruleta sólo si está prendida) salen de **`GET /api/landing/info`** (público, cache 60 s, en
`LANDING_OPEN_CORS_PATHS`; devuelve `{ baseUrl, refunds, referralPct, installBonus|null,
rouletteEnabled }`). Sin `?ref=` (el signup de acá no acepta referido) ni carga mínima. El resto
(`vercel.json` + `blank.html` + `demo.html`) sigue siendo lo de PAUTANUEVAsantino, con
`API_BASE_DEFAULT = 'https://cargas1girox.com'` (el `PUBLIC_BASE_URL` de este repo;
⚠️ NO `vipcargas.com`: ese dominio tiene challenge de Cloudflare y el preflight vuelve 403
HTML sin CORS → la landing muestra "Sin conexión"). Se deploya aparte (Vercel: `vercel.json`
manda a `blank.html` todo lo que no venga de Argentina; `?api=https://…` pisa el backend
para probar). Pide `GET /api/meta-pixel-id?c=CODE` (pixel del navegador del publicista;
sin campaña → sin pixel), `POST /api/landing/signup` y, si el dispositivo ya se registró
(`localStorage.girox_signed`), NO crea otra cuenta: muestra "Ya tenés tu cuenta" y manda
`POST /api/landing/touch` (last-touch) si viene con `fbclid`. Al crear, dispara en el
navegador `CompleteRegistration` con `eventID = metaEventId` (= `reg_<id>`, el mismo
`event_id` de la CAPI → Meta deduplica) y redirige a `accessUrl#lc=usuario:clave`.

`POST /api/landing/signup` (público, sin auth): pide SOLO un nombre →
username único derivado (**#197:** PREFIJO del panel `Config['usernamePrefix']`, default
VACÍO + base saneada recortada a 18−prefijo−3 + sufijo de EXACTAMENTE 3 dígitos → `pedro042`,
o `g1pedro042` con prefijo `g1`; "gx" solo si quedan menos de 3 caracteres;
reglas de 1girox + colisión local CI) + PIN de 6 dígitos → se crea en **1girox PRIMERO** (key del
publicista si la campaña la tiene → `giroxOwnerCampaign`; si no la master; si
falla, no queda cuenta local huérfana) → `User` con
`acquisitionSource:'landing'` (valor del enum) y `phoneVerificationPending`
(el SMS se exige recién al RETIRAR) → responde `{ accessUrl, username,
password, metaEventId }`. El `accessUrl` es el access-link de un solo uso + `&ir=creds`
(#198): la PWA muestra el **recuadro de usuario+clave** apenas carga (las credenciales
viajan en el fragmento `#lc=`, nunca al server; `ui.js _showLandingCredsScreen` →
`_landingCredsReady` al canjear → botón "ENTRAR A MI CUENTA" habilitado a los 2 s, auto-entra a
los 10 s; `VIP.state._landingCredsActive` mientras está a la vista) y además deja las
credenciales en un `Message` de sistema en el chat del cliente. **#201:** el botón
(`VIP.ui.landingEnterApp`) lleva al INICIO de la app (chat + menú), NO al casino, y espera a
que `verifyToken` haya mostrado `#chatScreen` (`_landingSessionReady`, hasta 12 s) antes de
destapar, así nunca se ve el login violeta; el casino embebido se abre solo desde "PÁGINA
CASINO AQUÍ". `ir=casino` (landing vieja) sigue soportado: abre el casino directo. El canje **NO fuerza `mustChangePassword`** para
cuentas de landing. Anti-abuso: `landingIpLimiter` por IP/hora + kill-switch
`LANDING_SIGNUP_DISABLED`. CORS: `/api/landing/signup`, `/api/meta-pixel-id` y
`/api/landing/touch` (`LANDING_OPEN_CORS_PATHS`) tienen CORS REFLEJADO (los dominios
puente rotan) y se saltean el `cors()` estricto global — ver el middleware antes del
`app.use(cors(...))` en server.js. Conversión: CompleteRegistration a Meta CAPI
(`signup_landing`, `event_id reg_<id>`) + webhook fb-ads + webhook saliente `registro`.
**Last-touch** (`POST /api/landing/touch`, #198): actualiza `metaFbc/metaFbp/landingUrl` y
`User.lastTouchCampaign` (+`lastTouchAt`) del jugador que volvió por otro anuncio;
`acquisitionCampaign` (first-touch) no se pisa. `metaCapi.resolveEventScope` lee
`lastTouchCampaign` primero para elegir el publicista de los webhooks salientes.

**Último acceso por campaña (#241, 2026-12-01, réplica #1169 de PICAROJAoficial):** `attribution.last_touch_url` / `last_touch_at` /
`last_touch_campaign_code` = `User.lastTouchUrl` / `lastTouchAt` / `lastTouchCode`. Los escriben el alta de la landing (`_signupTouch`), la PWA
con sesión (`campaign.js` → `POST /api/attribution/touch`) y `POST /api/landing/touch` (límite `touchIpLimiter`). Un acceso cuenta solo
si la URL MUESTRA la campaña (`_touchClean` / `_touchResolve`; el código que la PWA recuerda en la cookie `vip_campaign` no cuenta). El
enlace de campaña (`/:code`) se sirve con `window.__VIP_CAMPAIGN_FRESH__ = true` (no ponerlo en `/` ni en el catch-all); la app no cuenta
recargas, volver atrás, ni el mismo clic de anuncio dos veces. Son INFORMATIVOS: el publicista lo sigue
decidiendo solo `lastTouchCampaign`, que se escribe únicamente con fbc válido. La landing manda fbc/fbp solo si el acceso trae
`fbclid`. Test: `node scripts/test-last-touch.js`.

### 4.11 Novedades del manual Partner API v1.11 (2026-08-13) — contexto, sin código

(El PDF no está en este repo — si se consigue, guardarlo como
`docs/PARTNER-APIv1.11.pdf`, igual que el repo original.)

1. **v1.11 — `agent_id` en `POST /players` + `GET /agents`:** la key de la
   cuenta raíz puede crear un jugador colgado de un sub-agente de su red, y
   `GET /agents` lista el subárbol (sirve de diagnóstico: una key de
   publicista devuelve lista vacía). ⚠️ Probado en vivo (en el repo original):
   es "crear y ENTREGAR" — apenas el jugador nace bajo el sub-agente, la key
   creadora recibe `404 player_not_found` en lectura Y en depósito. **NO
   reemplaza el ruteo por keys de publicista** (el pool por publicista, §4.3,
   sigue siendo la solución). Error nuevo: `422 agent_not_allowed`.
2. **v1.10 — bono con `multiplier: 0` = regalo directo:** se acredita
   disponible/retirable al instante, sin reclamo, y **ya no pisa el bono en
   curso**. **IMPLEMENTADO 2026-09-07** como vía por defecto de todos los
   regalos (§4.5). Queda PENDIENTE (sin pedido del owner): relajar los guards
   bono-sobre-bono para regalos con multiplicador 0 (hoy siguen estrictos).
3. **v1.12–1.15 (manual en `docs/PARTNER-APIv1.15.pdf`):** reglas automáticas
   de bono del agente (`promo_code` / `no_bonus` en el depósito, `bonus.auto_rules`
   en `GET /config`; un `/deposit` sin params de bono HEREDA la campaña vigente
   del agente — si el owner configura una "promo 1er depósito" en su panel, las
   cargas por API la aplican solas), `embed:true` en `/session` (oculta los
   controles de sesión del casino en el iframe), `GET /chip-requests` (listado de
   solicitudes de carga/retiro, requiere habilitación del operador) y whitelist
   de IPs por key (`401 ip_not_allowed`). Nada de esto está cableado.

## 5. Flujos principales

- **Username tomado por OTRA estructura de 1girox (2026-09-07):**
  `syncUserToPlatform` devuelve `code:'username_taken_foreign'` cuando el nombre
  está tomado en la plataforma pero nuestra key no lo ve (los usernames son
  únicos en TODA la plataforma, la visibilidad es por rama). TODAS las altas
  rebotan con 400 sin dejar cuenta local (registro, register-quick, POST
  /api/users, POST /api/admin/users — borran la local recién creada —, alta del
  publicista — sync ahora con await inline). El SSO marca `giroxSyncStatus:
  'error'` en cuentas ya rotas. No se rescatan: username nuevo.
- **Registro**: `POST /api/auth/register` (user+pass; OTP solo si manda teléfono) o
  `register-quick` (link de pauta con campaignCode válido, sin SMS,
  phoneVerificationPending=true → no puede retirar hasta verificar). Crea en 1girox
  PRIMERO (`girox.syncUserToPlatform`); guarda atribución, fbc/fbp, registrationIp.
  Crea ChatStatus solo el flujo público (los usuarios creados por admin/publisher NO —
  evita chats vacíos).
- **Alta pública = nunca vincular (#250, réplica #279c de BUFFALOGIROX):** si
  `syncUserToPlatform` devuelve `alreadyExists` (el jugador ya existe en 1girox y no
  está en la base), `register` / `register-quick` responden 400 "Ese nombre de usuario
  ya está en uso. Elegí otro." y `landing/signup` (rama master) 409 "No pudimos crear tu
  cuenta con ese nombre. Probá de nuevo." (username con sufijo al azar), SIN crear nada
  local. Antes se VINCULABA con la clave del que se registraba ⇒ cualquiera con un SMS
  propio se quedaba con la cuenta y el saldo de un jugador que nunca entró a la app. La
  rama de landing con key de publicista ya rechazaba (`createUserAsPublisher` da
  `success:false`). Siguen vinculando: el login (después de `validateCredentials`),
  las altas del panel / publisher-admin y la auto-reparación del SSO (autenticados).
  Test: `node scripts/test-signup-no-link.js`.
- **Cambio de clave** (`POST /api/auth/change-password` y `/pending` para el modo
  temporal sin SMS): el cartel obligatorio del primer ingreso (`mustChangePassword`)
  y el de Configuración van por acá. Con `closeAllSessions` sube `tokenVersion`
  (cierra los OTROS dispositivos) y responde `token` fresco con el tokenVersion
  nuevo (+ cookies del panel si es staff) para que el dispositivo que cambió la
  clave siga adentro; la PWA lo adopta con `_adoptFreshSessionToken` (estado,
  localStorage y re-`authenticate` del socket, y lo reafirma a los 1,5 s y 5 s). Sin
  `token` en la respuesta, el front recarga y pide login (compat con back viejo).
  `verifyToken` (solo al arrancar) nunca borra un token distinto del que usó en su
  consulta (#190b: una 401 vieja no pisa el fresco).
- **Login**: `POST /api/auth/login` (~L3361). `findUserByUsernameCI` con
  `critical:true` (fallback regex SIEMPRE disponible — nadie queda afuera). Si no existe
  local pero SÍ en 1girox, se crea la cuenta local al vuelo (cubre jugadores que nunca
  pasaron por VIPCARGAS). Soporta login por teléfono, OTP y `temporaryCode`. Roles staff
  reciben las cookies admin. JWT 30d (registro: 90d). **Efecto lateral importante**: si
  el usuario todavía tiene `giroxPasswordSynced:false`, acá se aprovecha que la clave
  viaja en claro para replicarla en 1girox (fire-and-forget, una sola vez por usuario).
- **Alta por publisher_admin**: `giroxPublisherKeys.createUserAsPublisher(campaignCode)`
  firma el `POST /players` con la **API key de la campaña**, así el jugador queda colgado
  del publicista correcto en la jerarquía. Sin key configurada (o si falla) → fallback a
  `girox.syncUserToPlatform` con la key master. ⚠️ Si el username YA existía en 1girox,
  queda bajo el agente que lo creó primero: recrearlo con otra key NO lo mueve de rama.
  Cargas, retiros y bonos van SIEMPRE por la key master (los depósitos salen del saldo
  del dueño de la key — que es lo que queremos).
- **Pauta / vanity URL**: `GET /:code` matchea Campaign.code exacto (DB directa) o slug
  del publisher (cache 30s). Setea cookie httpOnly `vip_campaign` (60 días) → el server
  reinyecta el código en CADA carga SPA (`renderIndexHtml`) para que "registro sin SMS"
  sea determinístico (las webviews de Meta rompen localStorage).
- **Bienvenida**: `POST /api/messages/welcome` — mensajes de SISTEMA + upsert de
  ChatStatus. Throttle 24h server-side. Guard `_isStaleClientWelcome` descarta
  bienvenidas-fantasma de PWA cacheadas viejas.
- **Multicuenta por TITULAR del comprobante (2026-09-16, #184, espec §B):**
  `_findHolderConflict(userId, holderName)` cruza el titular que leyó la IA contra
  comprobantes verificados de OTRAS cuentas (`originHolderKey` o nombre exacto para
  filas viejas) y movimientos bancarios de OTRAS cuentas (`fromKey`/`fromName`). Se
  usa (1) al verificar el comprobante → nota admin-only "🚨 MULTICUENTA POR TITULAR";
  (2) en `hgcashAutoCarga` tras el cruce de identidad bancaria (`_bankIdentityOr`) →
  la carga entra igual + alerta (acá la auto-carga no aplica bonos automáticos);
  (3) en el fraud-check del panel (señales `bank` 🏦 y `receipt_holder` 🧾). No
  bloquea a nadie solo (homónimos, cuentas familiares): avisa. Fail-open.
- **Chat**: HTTP `POST /api/messages/send` + socket `send_message` (misma lógica
  duplicada: validaciones, comandos `/`, SLA, comprobantes). Imagen de cliente →
  `analyzeComprobanteFromMessage` (IA, fire-and-forget) → aviso adminOnly
  (duplicado/verificado/manual) → `hgcashMatchFromComprobante`.
- **Carga manual**: `POST /api/admin/deposit` → `girox.depositToUser` con
  `reference = vip-dep-<txId>` (el uuid se genera ANTES de llamar y después se reusa
  como `Transaction.id`: así una operación de 1girox se rastrea hasta su fila local y
  viceversa). El bonus va como segunda llamada (`vip-depbonus-<txId>`); el mensaje al
  cliente refleja el resultado REAL y si el bonus falla → alerta adminOnly.
  Consume PromoBonus vigente y movimiento hgcash
  pendiente del mismo monto (`hgcashConsumeOnManualDeposit`; #247: se lanza apenas se acredita —
  reclama la transferencia — y se espera DESPUÉS del `Transaction.create`, donde se persiste
  `metadata.movementId` leyendo el movimiento con `transactionId` = id de la carga). Mensajes `/sys_deposit*`,
  `/sys_reminder`, `/sys_install_app`, `/sys_recover_100`.
- **Finpro (#217–#219, banco PARALELO a hgcash; réplica de #368–#370 de AUTOGIROXcompartido):**
  `src/services/finproService.js` (copia 1:1 del gemelo; cliente único: `X-API-Key`/`X-API-Secret`
  en todo; token de cliente `POST /api/banks/{bankId}/auth/token/client` → `x-access-token`
  cacheado 1 h y renovado con < 120 s o ante 401; `_request` nunca tira; ring buffer de llamadas
  para el diag). Config: `Config['finpro']` `{enabled, mode}` (interruptor y sombra/auto propios;
  ventana/mínimo/guard del pipeline se comparten con hgcash; `_bankCfgForMovement` arma la config
  efectiva por movimiento) + `Config['finproCredentials']` (key/secret cifrados con `_credEncrypt`,
  + `bankId`, `account`, `fromCvu`, `baseUrl` en claro; `_loadFinproCredentials` cada 60 s →
  `finpro.setCredentialsOverride/setSettingsOverride`; "Probar y guardar" exige token OK y, con
  cuenta, saldo OK) + `Config['bankProvider']` ∈ `['hgcash','finpro']` (retiros).
  `_finproAccountCache` = titular de NUESTRO CVU (`accounts/information`) para `_destConsistentOk`.
  **Cargas por WEBHOOK (#220, camino principal):** `POST /api/finpro/webhook` (público, rate-limit
  240/min) = webhook SECUNDARIO de Finpro (eventos bancarios de los CVUs del Cliente API; Finpro
  pide una URL para entrantes y otra para salientes → se le da la MISMA). Firma HMAC-SHA256 hex de
  `X-Webhook-Timestamp + "." + rawBody` (`finpro.verifyWebhookSignature`, timingSafeEqual, ventana
  5 min configurable, acepta `[panel, ssm]` de `_finproWebhookSecrets()`; secreto en
  `Config['finproCredentials'].webhookSecretEnc` > `FINPRO_WEBHOOK_SECRET`): sin secreto en prod
  → 503 fail-closed; inválida → 401; válida → 200 `{success:true}` ya y procesa aparte.
  `finpro.parseIncomingWebhook` normaliza (`notification_id`, `transaction_data.{transfer_type,
  coelsa_id, amount, cbu_from, cbu_to}` + titular/CUIT/concepto/id de cuenta si vienen, con claves
  alternativas). `transfer_type 'E'` + `cbu_to ∈ finpro.ourCvus()` (principal + `extraCvus`) →
  pagador del aviso o `finpro.lookupPayerCached(cbu_from)` (`accounts/information`, cache 24 h,
  no fatal) → `_finproIngestIncoming(n,'webhook')` (dedupe atómico por `fp:<notification_id>` y
  por coelsa: una reentrega o un verify posterior nunca crean otro movimiento) →
  `hgcashMatchFromMovement` (mismo pipeline que hgcash). Saliente o entrante a otro CVU →
  `_finproIngestLedger` (`ignored`; salientes con `fpCoelsaId` de un retiro → `outKind 'payout'`,
  si no `handlePayoutStatusWebhook('finpro')` las retro-vincula al confirmar). Contadores
  `_finproWebhookStats` → diag. Sin el alta del webhook Finpro no manda nada (la transferencia
  queda en su portal) → rige el respaldo de abajo.
  **Cargas por COMPROBANTE (#219, respaldo):** `hgcashMatchFromComprobante` (corre
  si cualquiera de los dos bancos recibe cargas; cada candidato se evalúa con la config de SU
  banco), si ningún movimiento pendiente matchea y Finpro está activo, llama
  `_finproVerifyComprobante`: `transfers/verify/incoming` con el dato más fuerte (N° de operación
  con pinta de coelsa → `amount + occurred_at(createdAt) + window_minutes 180 + to_cvu`).
  `confirmed` con confianza exact/high y mismo monto → `_finproIngestIncoming(notification,
  'verify')` crea el `BankMovement` (`provider:'finpro'`, `fromKey`, coelsa = el del comprobante si
  la respuesta no lo trae) y va DIRECTO a `hgcashAutoCarga` (el match lo hizo Finpro; candados de
  siempre: claim atómico, `HgcashCharge` por coelsa, guard de duplicados, multicuenta bancaria,
  mínimo, bonos pendientes y lote automático, modo sombra/auto de Finpro, reference
  `vip-hg-<coelsa>`, vínculos `transactionId`/`chargeSource` + `metadata.movementId` del #183 ⇒
  bandeja y cierre diario lo ven como a cualquier movimiento). `not_found_yet` →
  `finproVerifyStatus 'pending'` + nota al agente y el cron `_finproReverifyTick` (2 min, claim
  atómico por `finproVerify.nextAt`, hasta 90 min; si mientras tanto hubo un depósito del mismo
  monto al cliente → `resolved`, no carga). `ambiguous` o confianza `medium` o monto distinto →
  `needs_review` + nota "coincidencia ambigua", NO se carga. 400/401/403 → `error`
  (credenciales/permiso `movements`), sin reintento. #220: si el N° de operación es un coelsa que
  YA está registrado (entró por webhook), NO se consulta: `pending` + mismo monto →
  `hgcashAutoCarga` directo; otro monto → `needs_review`; ya cargado → `resolved`. ⚠️ Ni webhook
  ni verify informan reversiones: **no hay detección de reversiones** para Finpro. Acá no se mueve
  el chat de sección (no existe el `_reopenChatForManualCharge` del gemelo): todo va por nota
  adminOnly. Un futuro "Listado para conciliación" enchufa en `_finproIngestIncoming(notification,
  'list')` + `hgcashMatchFromMovement` (ya gatea por banco).
  **Retiros (#218):** `Config['bankProvider']='finpro'` → `/pay` entra a `_payPayoutViaFinpro`
  (la rama hgcash no cambió): alias → CVU + titular por `accounts/information`
  (`resolvedCbu`/`lookupName`), claim atómico, mismo `_deductChipsAtConfirm`, `POST /transfers/cvu`
  con UN proceso por pago (`process_id` uuid v4 = `fpProcessId`; `transaction_id` =
  `finpro.transactionIdFor(id)` ≤ 11 chars; `concept 'VAR'`; `callback_url` =
  `/api/finpro/callback`; `initial_datetime` ISO -03:00) dentro de `finpro.withCvuLock(fromCvu)`
  (secuencial por CVU en la instancia: espera hasta 30 s al proceso anterior y reintenta 4× cada
  5 s ante 2454). `code 0201` → `fpAccepted:true`, status `paying`. Sin respuesta (red/timeout) →
  queda `paying` con ese `process_id` y el poll pregunta (si Finpro no lo conoce → `failed`
  reintentable); rechazo en el acto → `failed` (`fpAccepted:false`, mensaje de
  `finpro.describeCode`: 2449 saldo, 2418 bloqueada, 2454 en curso, 2455 bad request, 0414/0416
  CVU, 0583 transitorio, 0500 genérico). Un reintento reusa el `process_id` SOLO si
  `fpAccepted:true` (no manda otro lote: lo consulta); si no, uno nuevo. Estado:
  `_finproSyncPayout` (poll 45 s / `/sync` / callback) = `processes/status` → si `finished`,
  `processes/{id}/result`: fila con `coelsa_id` y `response_code` que no es de error →
  `handlePayoutStatusWebhook({status:'DONE', coelsaId}, 'finpro')` (guarda `fpCoelsaId`; sin PDF);
  código de la tabla (o forma 2xxx/04xx/05xx) o `fail_count>0` sin coelsa → `ERROR` con texto en
  español; terminó con `success_count≥1`, sin fallas ni código de error pero sin coelsa → DONE con
  warning (decisión defensiva); otro → sigue `paying` (`hgStatus 'finished_sin_resultado'`).
  `handlePayoutStatusWebhook(p, provider)`: la rama de bajadas `sweep-*` y `hgRequestId` es solo
  hgcash. `POST /api/finpro/callback` (público, rate-limit propio, siempre 200) = webhook
  PRINCIPAL (#220): con firma válida (misma HMAC) y `data[]` decide desde el payload (payout por
  `fpProcessId`/`fpTransactionId`; `completed` + `response_code` no-error ('0200') + coelsa → DONE;
  `failed`/código de error → ERROR + `fpAccepted:false`); sin secreto, firma inválida o payload
  legacy de solo contadores → PISTA: confirma por consulta (`_finproSyncPayout`). Nunca plata por
  un body sin firma. El cierre diario no cruza "pago sin movimiento saliente" para Finpro (las
  salientes del webhook secundario quedan en el libro, pero el cruce sigue siendo solo hgcash).
  **Panel:** `GET/POST /api/admin/banks` (POST devuelve `warning` si Finpro recibe cargas sin
  secreto de webhook), `GET/POST /api/admin/bank-provider`, `GET/POST /api/admin/finpro/config`,
  `GET/POST/DELETE /api/admin/finpro/credentials` (+ `webhookSecret`, `extraCvus` #220),
  `GET /api/admin/finpro/account`, `GET /api/admin/finpro/diag` (+ `webhooks`), `POST
  /api/admin/finpro/verify` (verificación manual, solo consulta). Públicos: `POST
  /api/finpro/webhook` (secundario), `POST /api/finpro/callback` (principal).
  `GET /api/admin/hgcash/movements?provider=` y `/api/admin/bank/tray` devuelve `finproEnabled`.
  Test en frío de firma/parseo: `node scripts/test-finpro-webhook.js`.
- **Bancos desde el #230 (réplica #202–#216 de AUTOREEMBOLSOSjygactivo) — ESTO MANDA sobre el párrafo de arriba donde difieran:**
  - **Tres llaves** (`GET/POST /api/admin/banks`, `_banksPayload`): cargas (`hgcash.enabled` / `Config['finpro'].enabled`), retiros
    (`Config['bankProvider']`, `getBankProvider()`), **cuenta que ve el cliente** (`Config['bankShown']` ∈ `hgcash|finpro|manual`,
    `getBankShown()`, default `hgcash`). Solo el banco elegido reescribe `Config['cbu']` (`_hgApplyActiveToConfigs` / `_fpApplyShownToCbu`),
    sin heredar nada de la cuenta anterior.
  - **Cuentas Finpro** — `Config['finproAccounts']` = `{ accounts:[{ key 'f1'…, label, apiKeyEnc, apiSecretEnc, webhookSecretEnc, bankId,
    account, fromCvu, extraCvus, baseUrl, alias, bank, titular, cuit, incomingEnabled }], activeKey, incomingMode, legacyKey }`. En memoria
    `_fpAccounts` / `_fpActiveKey` (recarga cada 15 s; la EN USO es el estado global de `finproService`). Helpers: `_fpList()` (panel, o la
    de SSM con key null), `_fpCtx(a)` (contexto de una cuenta para `finproService`), **`_fpCtxFor(key)`** (cuenta que hizo una operación; `null`
    → cuenta migrada `legacyKey`, si no SSM), `_fpAccountForCvu`, `_fpAccountOfMovement`, `_fpAccountReceives`, `_fpReceivingAccounts`,
    `_fpReadyPayouts/_fpReadyIncoming`, `_fpMovementAutoOff`, `_fpWebhookSecretEntries`, `_fpHolderOf` (titular de nuestro CVU,
    `_refreshFinproHolders`). **Migración:** si no existe `finproAccounts` y hay `Config['finproCredentials']` (#217–#220) se crea `f1` con
    eso; `finproCredentials` queda sin uso (no se borra). Excepción: si ese panel viejo no tenía key/secret propios (credenciales de AWS) no
    se migra y sus datos de cuenta / secreto de webhook siguen aplicándose mientras no haya cuentas (`_fpLegacySettingsOn`). Ya no existen `_finproAccountCache`, `_finproWebhookSecrets`, `_finproPublicState`.
  - **Endpoints:** `GET/POST /api/admin/finpro/accounts`, `DELETE /api/admin/finpro/accounts/:key`, `POST …/:key/activate`,
    `POST …/:key/incoming`, `POST …/accounts/incoming-mode`, `GET /api/admin/finpro/balance` (ver/rotar/pausar: admin, depositor,
    withdrawer; credenciales: solo admin). Se fueron `/api/admin/finpro/credentials` y `/api/admin/finpro/account`. `finpro/verify` acepta
    `key` (una cuenta) o pregunta a todas. `GET /api/admin/payouts` devuelve `bankAccount`, `otherBank`, `otherReady`, `otherAccount`.
  - **Webhook / verificación multi-cuenta:** la firma vale con el secreto de CUALQUIER cuenta (`sig.key` = cuál); la cuenta de una entrante
    se reconoce por el CVU destino (un CVU va en UNA sola cuenta) → `BankMovement.accountKey`. La verificación del comprobante pregunta a
    todas las que reciben (`_finproVerifyAcross`, la en uso primero); dos confirmaciones distintas = ambigua.
  - **Pagos:** `_payPayoutViaFinpro` sale por la cuenta EN USO y guarda `fpAccountKey`; `_finproSyncPayout` consulta con `_fpCtxFor`.
    `POST /api/admin/payouts/:id/pay` acepta `body.provider` (pagar ESE retiro por el otro banco) y `body.confirmOtherBank`. Candados: ver
    CLAUDE.md (rechazo definitivo, lote en vuelo `_finproInFlight`, `hgSendUnknown`, "POSIBLE PAGO DOBLE", `needsConfirm`).
  - **Rotación automática** — `Config['bankRotation']` = `{ enabled, onFailure, failChecks, onLimit, crossBank, movePayouts, loop,
    limits:{'hgcash:a1':{day,month,next}…}, log }` + `Config['bankRotationLap']` `{dayKey, n}` + candado `Config['bankRotationLock']`.
    `_bankRotationTick` (cada 2 min por instancia): mira la cuenta EN USO del banco que ve el cliente (`_rotCurrent`); tope = suma de
    `BankMovement` Inbound hoy/mes hora AR (`_rotUsage`, incluye los sin `accountKey` atribuibles); caída = N `_rotProbe` fallidos (contador
    por instancia). `_bankRotate` elige destino (el elegido `next` primero; mismo banco; otro banco con `crossBank`), reclama el candado y usa
    `_hgActivateAccount` / `_fpActivateAccount`. `GET/POST /api/admin/bank-rotation` (solo admin).
  - **Barra única de 🏦 Banco:** `GET/POST /api/admin/bank-in-use` (`_bankInUsePayload`; POST `{id:'finpro:f2'}` = cuenta EN USO de su banco +
    `bankShown` a ese banco; los retiros no se tocan).
  - Tests en frío: `node scripts/test-finpro-accounts.js` (45) y `node scripts/test-bank-rotation.js` (19) recortan bloques REALES de
    server.js por marcadores de texto (si se mueve un bloque de Finpro, ajustar los `cut(...)` del test).
- **AUTO-CARGA hgcash** (`POST /api/hgcash/webhook`, firma HMAC sobre rawBody,
  fail-closed en prod): guarda BankMovement → matching contra Comprobantes por
  monto + (N° operación==coelsa/externalID, o nombre de origen + destino consistente)
  dentro de una ventana (60min desde comprobante / 10min desde movimiento). Ambigüedad
  → NO carga. `hgcashAutoCarga`: claims atómicos de movimiento y comprobante → modo
  sombra o real → **mínimo $2.000** (menor → needs_review + aviso) → candado
  HgcashCharge por coelsa → guard anti-duplicado (misma carga <8min → needs_review) →
  `depositToUser` con `reference = vip-hg-<coelsa|movementId>` (**doble candado**: el
  índice único de HgcashCharge de nuestro lado y la idempotencia de 1girox del otro) →
  Transaction + mensaje + SLA. Fallo → se BORRA el HgcashCharge y es reintentable hasta
  3 veces (la reference estable impide que el reintento duplique la carga).
  **Cuentas hgcash desde el PANEL (#192 → #223, hasta 3 a la vez con una ACTIVA):**
  `Config['hgcashAccounts'] = { accounts: [{ key, label, tokenEnc, secretEnc, …Last4, accountId,
  accountName, cbu, alias, bank, titular }], activeKey, switchedBy/At }`, cifrado AES-256-GCM con
  clave derivada de `JWT_SECRET` (`_credEncrypt`); cada instancia lo descifra en memoria a los 8 s y
  cada **15 s** (`_hgAccounts`, `_hgActiveKey`). Lo legacy (`Config['hgcashCredentials']`, #192) se
  migra solo a la cuenta `a1` la primera vez. **Panel > SSM** (`HGCASH_API_TOKEN` /
  `HGCASH_WEBHOOK_SECRET` valen solo sin cuentas en el panel). La **ACTIVA** es la que paga
  (`hgcashPay.setTokenOverride`), responde el saldo y define lo que ve el cliente: al activar,
  `_hgApplyActiveToConfigs` escribe `hgcash.accountName/cbu/accountId` y `Config['cbu']`. **TODAS
  reciben:** `_hgcashWebhookSecretEntries()` → el webhook acepta la firma de cualquiera y guarda por
  cuál entró en `BankMovement.accountKey`; `_comprobanteToOurBank` reconoce el CBU/titular de
  cualquiera. **Qué cuentas cargan solas (#223b):** `incomingMode 'all'|'active'` (todas / solo la en
  uso) + `accounts[].incomingEnabled` (pausa por cuenta) → `_hgAccountReceives(a)`; un movimiento de una
  cuenta que no recibe se registra igual pero queda `pending` en la bandeja con `chargeError`
  explicativo (`_hgMovementAutoOff`: `hgcashMatchFromMovement` lo saltea, `hgcashMatchFromComprobante`
  no lo toma de candidato, `_comprobanteToOurBank` ignora su CBU/titular); asignar a mano sigue
  funcionando. `POST /api/admin/hgcash/accounts/incoming-mode` y `POST …/:key/incoming`.
  **Cada pago recuerda su cuenta** (`PendingPayout.hgAccountKey`, `BankSweep.hgAccountKey`):
  `hgcashService` acepta `token` opcional en todas las llamadas y las consultas de estado/recibo pasan
  `_hgTokenFor(key)` → rotar no rompe los pagos en curso. El pago/bajada recarga las cuentas antes de
  resolver (`_loadHgcashCredentials()`), así el cambio aplica al instante en todas las instancias.
  Endpoints: `GET /api/admin/hgcash/accounts` (admin/depositor/withdrawer), `POST` (admin: upsert,
  prueba el token contra `GET /accounts`, máx. 3), `DELETE /:key` (admin), `POST /:key/activate`
  (admin/depositor/withdrawer: el encargado rota). Legacy `POST/DELETE /api/admin/hgcash/credentials`
  siguen (escriben sobre la activa / borran todas). Panel: card "🏦 Cuentas hgcash" (sección **🏛️ Bancos —
  Configuración**, #224; antes en Comandos) + barra "Cuenta hgcash en uso · 🔁 USAR ESTA" en 🏦 Banco; badge HG con la cuenta en
  movimientos y bandeja (`hgAccount` en la respuesta). `hgcashPay.getToken()` devuelve el de la activa
  (NO leer `process.env.HGCASH_API_TOKEN` directo).
  **Fan-out** (#94 → #192): reenvía el webhook crudo+firma a las OTRAS páginas que
  comparten la cuenta hgcash. Destinos desde el panel (card 🔁, `Config['hgcashFanout'].urls`,
  hasta 5, cache 30 s; `GET/POST/DELETE /api/admin/hgcash/fanout`); sin ese Config vale
  `HGCASH_FANOUT_URL` (default autoreembolsos.com, 'off' para apagar). Un aviso que llega
  con `X-Forwarded-By` no se vuelve a reenviar, y nunca a la URL propia.
  **BANDEJA DEL BANCO (#183, réplica del #155 del gemelo):** manda el MOVIMIENTO, no
  la foto. Todo entrante `done` termina en un estado: cargado auto (foto matcheó) ·
  **asignado** por un agente desde panel→🏦 Banco (`POST /api/admin/bank/movements/:id/
  assign` → `hgcashAutoCarga` con `assign`, mismo candado por coelsa, MISMA reference
  `vip-hg-*`, sin comprobante, sin mínimo, red anti-duplicado saltable con `force`) ·
  **manual anclado** (el modal Depositar manda `movementId`: monto exacto, claim
  atómico antes de acreditar, `chargeSource:'manual_link'`; sin movimiento, `origin`
  otro_banco|sin_movimiento) · vinculado a una carga manual ya hecha (`/link`) ·
  "no corresponde" (admin, con motivo). `hgcashConsumeOnManualDeposit` además
  retro-vincula por TITULAR (`fromKey` vs `originHolder` del comprobante, 6 h).
  Salientes clasificados por externalID (`sweep-<id>` bajada / pago / unknown).
  El panel se actualiza por socket `bank_movement` (doc entero, sin `raw`) sin
  recargar — `_emitHgcashUpdate(kind, movementId)`. `BankMovement.chargeSource/
  transactionId` y `Transaction.metadata.{movementId, origin}` son los vínculos en las
  dos direcciones que el cierre cruza. `hgcashAutoCarga` devuelve `{ok, reason|txId}`.
- **Webhook hgcash — secreto exclusivo (#193, 2026-10-13):** si hay secreto cargado en el panel,
  `_hgcashWebhookSecrets()` devuelve SOLO ese: el `HGCASH_WEBHOOK_SECRET` de SSM deja de valer y
  los avisos de la cuenta hgcash vieja se rechazan. Sin secreto en el panel vale el de SSM. ⚠️ Si
  las dos cuentas comparten usuario/secreto de hgcash esto no alcanza (no hay filtro por CBU destino).
- **Bajadas** (#183): `POST /api/admin/bank/sweeps` (admin|withdrawer) → cash-out hgcash a
  un CBU externo (destino guardado en `Config['sweepDestinations']`, CBU o alias resuelto),
  externalID `sweep-<id>`; el webhook de estado (`_handleSweepStatusWebhook`) y el movimiento
  saliente (`outKind:'sweep'`) se vinculan solos. Telegram "🏦 BAJADA". Registro en BankSweep.
- **Cierre diario** (#183, `src/services/bankCloseService.js`): 3 cruces del día ART —
  banco↔sistema (entrantes sin acreditar / cargas sin transferencia ni origen / salidas sin
  pago ni bajada; vincula y PERSISTE pares inequívocos usuario+monto ±3 h), cajero 1girox
  (Σ opAmount de CashierSnapshot vs delta de saldo, tolerancia $5 — **hoy `sin_datos`**, la
  API no informa el saldo del agente) y errores (pago sin `debitConfirmed`, pago hgcash
  sin movimiento, ambiguos sin resolver). Cron `_runDailyCloseTick` a las 00:05 ART (claim
  `Config['dailyclose_last']`) → Telegram con arrastre + socket `bank_close`. Panel→🏦
  Banco→Cierre: recalcular, resolver diffs con nota (admin).
- **Retiro self-service**: `POST /api/withdrawal/request` — exige phoneVerified, lock
  anti-doble, chequeo de saldo (UX), dedup 10min → crea PendingPayout
  (`deductAtPay:true`, SIN descontar) → mueve el chat a Pagos. El AGENTE confirma:
  `POST /api/admin/payouts/:id/pay` → `_deductChipsAtConfirm` (saldo **`available`**, no
  `balance` — ver §4.5 → `withdrawFromUser` con `reference = vip-payout-<payoutId>` →
  verificación anti-fantasma de que bajó) → cash-out hgcash (externalID=payout.id =
  idempotencia; retry con accountId fresco ante 403) → webhook/poller confirma DONE →
  aviso `/sys_payout_paid` + comprobante PDF (foto vía mupdf + link permanente
  `/api/payout-receipt/:id`). Rechazo (`/cancel`): si NO se descontó → nada que
  devolver; si se descontó → devolución (split bonus/fichas para pagos legacy).
  `pay-other-bank` = pago manual (descuenta igual). Poller `_pollPayingPayouts` cada
  45s (últimas 2h) cubre webhooks perdidos. Con `Config['bankProvider']='finpro'` el `/pay`
  entra a `_payPayoutViaFinpro` (ver "Finpro" más arriba: un proceso por pago, secuencial por
  CVU, estado por `_finproSyncPayout`).
- **REEMBOLSO EN VIVO acumulativo de por vida** (2026-09-11, espec completa en
  `docs/ESPEC-REEMBOLSO-1GIROX.md`; aritmética PURA en `src/utils/cashbackFormula.js`
  validada por `scripts/test-cashback-formula.js`; motor `_cashbackStateToday` en
  server.js tras `_refundReference`):
  `reclamable = floor(pct% × max(0, netoDePorVida − regalado) − cobrado)`, capado
  por `topeDiario − cobradoHoy`, con mínimo. `netoDePorVida` = `User.
  cashbackCarryNet` + netwin casino (ancla → hoy): cuando el tramo vivo pasa los
  85 días se PLIEGAN 60 días al carry con `updateOne` condicionado al ancla previa
  (multi-instancia safe). `regalado` = por tramo (< ancla / ≥ ancla) el MAYOR
  entre nuestras Transactions de regalo (`deposit.bonus` + bonus/fire_reward/
  refund/rakeback/vip_levelup/referral_commission/roulette, INCLUIDO el propio
  cashback cobrado → sin "reembolso del reembolso") y el `bonus.granted` oficial.
  ⚠️ La Transaction 'bonus' aparte de la carga con bonus del agente
  (`metadata.source:'deposit_bonus'` / "Bonificación incluida en depósito…") se
  EXCLUYE: ya está en `deposit.bonus`. La suma local matchea por `userId` O
  `username` (Transactions viejas de reembolso sin userId). Una ganancia grande
  resta PARA SIEMPRE; al reclamar queda en 0. Reclamo (`POST /api/cashback/
  claim`): recalcula fresh → reserva CashbackClaim (índice único userId+dateKey+
  seq) → guard 20 s contra otro reclamo → `_creditGiftWithRollover` (= el helper
  del fueguito: `/bonus` con el rollover del panel; cae a depósito CON multiplier
  si el jugador tiene bono activo o el feat no está) con reference `vip-cbk-*` →
  Transaction `bonus` + `metadata.source:'instant_cashback'` + nota admin-only.
  Config `Config['instantCashback']` ({enabled, pct, rolloverX, minArs,
  maxDailyArs}; default APAGADO) desde la card "📉 Reembolso en vivo" del panel
  (solo admin general). Status `GET /api/cashback/status` (`?fresh=1` con
  cooldown 30 s).
- **Reembolsos**: `POST /api/refunds/claim/{daily|weekly|monthly}` — lock Redis,
  ventanas de `models/refunds.js` (semanal: lunes/martes; mensual: desde día 7),
  rangos en hora ART de `src/utils/periodRanges.js`, NETWIN real de
  `girox.getPlayerStats(username, …)` (**sólo casino**, ver §4.6; por username, sin
  gate de ID). **Desde 2026-09-11 (espec §5):** `netLoss = max(0, casinoNetwin −
  bonusGranted)` del período (lo perdido de regalos no genera reembolso) y del
  monto calculado se resta lo ya cobrado como REEMBOLSO EN VIVO dentro del
  período (`_cashbackPaidBetween`) — en el status y en los 3 claims.
  El % sale del RANGO por pérdida del período
  (`src/utils/refundTiers.js`). **Desde 2026-08-05 los rangos son EDITABLES desde
  el panel y CADA PERÍODO tiene su propia escalera** (diario ≠ semanal ≠ mensual):
  `Config['refundTiersByPeriod']` (`{daily/weekly/monthly: [{name,pct,max}]}`),
  leída SIN cache por `getRefundTiersByPeriod()` (server.js) con fallback a
  `DEFAULT_TIERS` (3/6/10%) por período si falta/es inválida. Validación en
  `refundTiers.normalizeTiers` (1-6 rangos, % 0-100, umbrales crecientes, último
  sin techo). Endpoints `GET/POST /api/admin/refund-tiers` (solo admin general);
  el POST devuelve `commandWarnings` = comandos `/sys_*` cuyo texto menciona
  porcentajes (esos se editan A MANO desde COMANDOS). El status manda
  `tiersByPeriod` (+ `tiers` legacy = la del diario). Los viejos
  Config['refundPercents'] quedaron `enUso:false` y su card del panel fue
  reemplazada por el editor de rangos. **El RefundClaim se CREA antes de acreditar** (el índice único
  `userId+type+periodKey` es el candado atómico contra doble cobro; si el crédito
  falla se borra la reserva). El crédito va por `creditUserBalance` = **bono 0
  "regalo directo"** (§4.5; antes depósito libre) con la reference derivada del período.
  Ver #96 y §4.4. ⚠️ En la UI los reembolsos muestran SOLO el % — los nombres
  Bronce/Plata/Oro son del nivel VIP (abajo). **Mínimos para cobrar (2026-08-14):**
  `Config['refundMinimums']` = `{weekly:1500, monthly:5000}` (0 = sin mínimo; el
  diario no tiene), leída SIN cache por `getRefundMinimums()`. Si el reembolso
  CALCULADO da > $0 pero menos que el mínimo, el claim rechaza ANTES de la
  reserva atómica (no quema el una-vez-por-período) con el mínimo VIGENTE en el
  mensaje + `belowMinimum/minAmount`; el status expone `minAmount`/`belowMinimum`
  por período. Editables en la misma card del panel (POST acepta `minimums`
  OPCIONAL: un panel viejo cacheado no los pisa).
- **Lotes de notificaciones con regalo** (NotifBatch, 2026-08-14; **#191 réplica
  completa del gemelo**): envío masivo (o código público) con regalo.
  `percent` + `applyMode:'agent'` → PromoBonus `sourceRuleCode:'lote'` (cartel verde,
  LO APLICA EL AGENTE, exento del cap 30%). **`percent` + `applyMode:'auto'`
  (default del panel) → PromoBonus `autoApply:true`: el SISTEMA lo suma solo en la
  carga** — `claimAutoPromoPercent(user, usedBy)` (reserva atómica: scope `first`
  active→used; scope `all` `usesCount++`; respeta la franja `_inDailyWindow` en hora
  ART) → el % viaja como `bonusAmount` + `bonusMultiplier` (`_loteMultiplierFor`:
  rollover del lote o default, el global lo pisa) de la MISMA operación de 1girox →
  `settleAutoPromoPercent` (ROI) o `revertAutoPromoPercent` si la carga o el bono
  adjunto fallaron. Hooks: `POST /api/admin/deposit` (solo si el agente NO puso bonus y
  `_pendingBonusFor` no dio nada; la reserva va después de las validaciones del
  movimiento bancario) y `hgcashAutoCarga` (solo sin bono pendiente y sin `_dupBank`).
  **Una carga = como mucho UN bono automático** (bono app → % ruleta → lote). Tope
  #172: `_loteBonusAmount(amount, pct, cfg)` con la regla de `Config['installBonus']`
  (`capArs`/`excessPct`; `_loteCapTxt` para los textos). Traza en
  `Transaction.metadata.loteBonus`. **#173:** en modo código el PromoBonus vence a
  `useHours` del canje; historial con resumen (`usados/activos/vencidos/bonoTotal`) y
  detalle con `summary` + `outcome`. `fixed` → fichas
  AUTOMÁTICAS por `_creditNotifBatchGift` con **LEDGER DE INTENCIÓN**: la
  Transaction `bonus` (`metadata.source:'notif_batch'`, no cuenta como carga)
  se escribe ANTES de acreditar (status 'pending') y se completa después — da
  idempotencia real ante crashes (el reintento saltea el guard bono-sobre-bono
  y resuelve por `duplicate:true` con la reference estable `vip-nbatch-*`) y
  hace que los caps anti-abuso (3 créditos/24h, $300.000/7d por usuario
  cruzando todos los lotes; cuenta pending+completed → no se evaden por
  concurrencia) no dependan de un write fire-and-forget. **#177 fichas POR
  TIEMPO con RECLAMO (`claimRequired`, default salvo tilde "directo"):** el motor NO
  acredita, solo avisa (`/sys_lote_aviso_reclamo`, push con `giftClaim`); el cliente
  ve la card dorada (`GET /api/gift/pending`) y toca RECLAMAR (`POST /api/gift/claim
  {batchId}`: reserva atómica `claimedAt` → `_notifBatchFichasAfterClaim`, el MISMO
  helper del canje por código; fallo limpio libera la reserva; `/sys_lote_reclamo_
  cash`). Lo no reclamado antes de `expiresAt` no se paga. Tope pasado →
  bloqueo + alerta `security_alert` (toast rojo en el panel + nota
  admin-only). Guard bono-sobre-bono solo en el PRIMER intento; auto-claim
  v1.7. Envío por motor reanudable (§7), NUNCA en la request; al VENCER el
  lote (`expiresAt`) el motor cierra los pendientes sin acreditar ni
  notificar (anti lote-zombie: la cola procesa los 20 más viejos). Los textos
  automáticos al cliente son editables por COMANDOS (`/sys_lote_aviso_*` para
  el bloque del regalo, `/sys_lote_canje_*` para el canje). Canje de códigos: hook
  `_tryClaimNotifBatchCode` al principio de `POST /api/community-code/claim`
  (null = no es de lote → sigue el welcome code intacto) y en `POST /api/gift-code/
  claim` (#191, solo lotes); membresía sin revelar
  códigos ajenos; público con append atómico + cupo (`$expr $size`); SIN gate
  de app instalada a propósito. Rollover del fixed y del % automático validado
  contra `bonus.multipliers` (⚠️ no `rollover.multipliers`). Audiencias: lista
  (array o string), inactivos, todos, público y **`segment`** (#191,
  `_resolveNotifBatchSegment`: sin entrar / sin cargar / cargaron hace poco + mín.
  cargas + mín. $ + publicista + cupo). Endpoints
  `/api/admin/notif-batches` (+`/preview`, `/:id`): enviar/preview
  admin+depositor, historial también withdrawer. La PWA canjea desde el botón 🎁 de
  la cabecera (modal "🎁 Regalos con código": fichas para RECLAMAR + canje + ℹ️) y desde
  el modal "🎁 Reclamar Bono con Código" del menú ☰ (los estados pending/used/credited
  del welcome code muestran un input extra para códigos de lote).
- **Webhook saliente `visita` (#235):** opcional por destino (`events.visita`). `_notifyVisit(req.user, {installed})` se llama desde
  `/api/auth/verify` y `/api/activity/ping`; reclama `User.lastVisitWebhookAt` (una cada 30 min por jugador, atómico) y recién ahí hace
  `outboundWebhook.notify('visita', …)` con `eventKey` `visita_<userId>_<ms>`. Body igual al resto + `visit: { installed }`. Solo rol
  `user` y con sesión; si ningún destino lo pidió no toca la base. Un punto nuevo de "el jugador abrió la app" llama a `_notifyVisit`.
- **Webhooks SALIENTES a publicistas (#197, réplica del #334/#346 del gemelo):**
  `src/services/outboundWebhookService.js` (configurado desde server.js con
  `getDestinations` = `_getOutboundWebhooks()`, `resolveScope` =
  `metaCapi.resolveEventScope`, `publicBaseUrl`). Destinos en
  `Config['outboundWebhooks'].destinations[]`: `{id, name, url, secretEnc (cifrado con
  `_credEncrypt`, clave de #192), enabled, scope 'all'|'publishers', publishers[],
  events {registro, primera_carga, carga, retiro}, fields {atribucion, contacto},
  auth {mode hmac_ts|hmac_body|bearer|header, header, prefix}}`. Registro y primera
  carga van siempre; cargas, retiros, atribución y contacto son opcionales por destino.
  Alcance: `resolveEventScope` → publicista de `acquisitionCampaign` o
  `giroxOwnerCampaign` (acá no existe `lastTouchCampaign`). **Aviso:** POST JSON con
  `X-Webhook-Event/Id/Timestamp/Signature` (HMAC-SHA256 hex de `"{ts}.{body}"`) + lo que
  pida el `auth.mode`; body `event, event_id (estable: <evento>_<userId>_<txId|payoutId|reg>),
  sent_at, site, test, user{id, created_at, campaign, publisher, influencer, source, channel}`
  (**sin username**, #344), `amount, currency, first_deposit, transaction_id, occurred_at,
  attribution?, contact?`. **Entrega:** fire-and-forget, 3 reintentos inmediatos (1/4/16 s),
  después `OutboundWebhookQueue` cada 5 min hasta 10 intentos (worker al boot junto al de
  fb-ads); 4xx salvo 408/429 no se reintenta. **Hooks:** los 3 registros, `/api/admin/deposit`
  (`carga` + `firstDeposit` vía `_isFirstDeposit(user.id)` = exactamente 1 depósito real →
  `primera_carga`), `hgcashAutoCarga`, `/api/movements/deposit` (`{unrecorded:true}` porque
  no escribe Transaction) y `notifyPayoutPaid` (`retiro`). Un flujo de carga/registro NUEVO
  tiene que llamar `outboundWebhook.notify(...)` al lado de su `fbAdsWebhook.notify`.
  Endpoints `GET/POST /api/admin/webhooks`, `DELETE /:id`, `POST /:id/test` (solo admin
  general). `fbAdsWebhookService` (destino único por SSM) sigue igual, en paralelo.
- **Prefijo de los usuarios nuevos (#197, réplica del #328):** `getUsernamePrefix()`
  (`Config['usernamePrefix']`, default VACÍO = sin prefijo, cache 60 s). Lo usan la landing (§4.10), el
  panel (altas del admin y del publisher_admin precargan el prefijo y rechazan "prefijo
  solo") y la PWA (`registerUsername`). Público: `GET /api/config/access` →
  `{usernamePrefix}` (mismo path que el gemelo; acá sin interruptores de SMS). Admin:
  `GET/POST /api/admin/username-prefix`.
- **Niveles VIP** (2026-08-03, réplica de Stake): se sube por APOSTADO acumulado de
  por vida (buckets `VipWagerMonth`, ver §2 y el motor en
  `src/services/vipLevelService.js`; lee el batch de stats en modo PARCIAL — un grupo de key de publicista que se corta
  no tira los datos de los demás, solo esos esperan al próximo tick, #248). Escalera en `src/utils/vipLevels.js`: umbrales
  de Stake en USD × `VIP_USD_ARS_RATE` (1500) — Bronce $15M ARS … Diamante V $750.000M.
  Cada nivel destraba: (a) **bono one-time** al alcanzarlo (lo acredita el motor con
  depósito libre, reference `vip-lvl-<userId>-<idx>`, aviso por chat+push vía
  `/sys_vip_levelup`; `duplicate:true` = otra instancia ya pagó → no re-notificar) y
  (b) **rakeback semanal**: `POST /api/vip/rakeback/claim` paga `rakebackPct` del
  APOSTADO de casino de la semana pasada (gane o pierda) — mismo patrón de reserva
  atómica que los reembolsos (RefundClaim type `rakeback`, periodKey
  `rake:<lunes>`, reference `vip-rake-<lunes>-<userId>`). Estado:
  `GET /api/vip/status` (nivel, progreso, escalera, rakeback). El nivel NUNCA baja;
  `lifetimeWagered` sólo se escribe con `$max`. **On/off desde el panel** (SOLO admin
  general, `GET/POST /api/admin/vip-levels` → flag `vip_levels_disabled` en Config;
  apagado = no acumula, no paga, la PWA oculta la sección; reactivar recupera todo
  solo porque los buckets se recalculan con `$set`).
- **Referidos**: preview/calculate (delta incremental sobre ledger de payouts) /
  payout (acredita con `giroxService.creditUserBalance`, reference
  `vip-refcom-<payoutId>` reusando el documento de intentos fallidos). El revenue sale
  del netwin del panel × `GIROX_REFERRAL_COMMISSION_PCT` (8%) y sobre eso la tasa del
  referidor (7%). Ver §4.6.
- **Ruleta diaria** (#188 → **#206, réplica de PAUTANUEVAsantino**): `Config['dailyRoulette']`
  = `{ enabled, prizes:[{label, emoji, type, value, rolloverX, weight}], requireDeposits,
  depositDays, requireAppInstalled }` (`getDailyRouletteConfig`; legacy `minCargas30d`/`requireApp`
  se traducen; default = activada, 1 carga en 7 días, app exigida, premios del gemelo). Elegible =
  `enabled` + (app instalada si se exige) + **≥ requireDeposits cargas reales en los últimos
  depositDays días** (`_dailyRouletteDepositsOk`, 0 = histórico); si no, la PWA muestra la celda
  bloqueada con las cargas que faltan (ruleta apagada = sin celda). **Un giro cada 24 h** desde el
  último (`_dailyRouletteCooldown`; el índice único userId+dateKey queda como anti-race). Pick
  ponderado por `weight` + **budget pacing** (solo dinero). Premio `cash` → `girox.creditGift` con el
  `rolloverX` de la fila (el global lo pisa), reference `vip-roulette-<spinId>`, `Transaction
  type:'roulette'` + `metadata.source:'daily_roulette'` (idempotente por `metadata.spinId`);
  `credit_failed` → retry con la MISMA reference. Premio `percent` → pendiente en el User
  (`dailyRoulettePendingPct/Label/SpinId/At`), **vence a las 24 h** (`DAILY_PCT_TTL_MS`,
  `_expireDailyRoulettePct` cron 15 min + lazy; giro → `percent_expired`); lo aplica el SERVER en la
  carga vía `_pendingBonusFor` → `_settlePendingBonuses(user, agent, {amount, bonus, txId,
  transactionId, adminRole})` → `_consumeRoulettePercent` (giro → `percent_used` con
  `usedAt/usedBy/usedOnAmount/usedBonusARS` + Bonificación propia `_recordAppliedBonusTx`), o a mano
  con `POST /api/admin/users/:id/roulette-percent/use` (`usedBonusARS 0`). Admin: `GET/PUT
  /api/admin/roulette/config`, `POST /api/admin/roulette/reset-daily {notify}` (borra hoy + últimas
  24 h; aviso push solo si la ruleta está activada), `POST /api/admin/roulette/reset-user
  {userId|username}` (solo admin general; emite `rewards_changed` al cliente), stats con
  `pctWon/pctUsed/pctExpired/pctBonus`. `getDailyRouletteConfig()` setea
  `notificationService.setRouletteActive(enabled)` (candado de pushes, ver §7).
- **Fueguito**: reclamo diario sin requisitos; premios de hitos (editables en panel,
  Config['fireMilestones']) exigen actividad de cargas y expiran el mismo día. Crédito
  con depósito libre (`vip-fire-<userId>-d<día>-<fecha>`).
- **Bono por instalar la app** (#100: % en la PRÓXIMA carga, lo aplica el agente; ya no
  acredita monto): exige standalone real (token FCM), teléfono verificado (salvo creado
  por agente), anti-multicuenta por token, reserva atómica. **#188 regla con TOPE:**
  `Config['installBonus'] = { enabled, pct, capArs, excessPct }` (default ACTIVO, 100% hasta $5.000 +
  20% del resto; **#222** `enabled:false` = la app no muestra el cartel ni deja reclamar
  (`INSTALL_BONUS_OFF`), no se manda `/sys_install_app`, Información/pauta/ruleta no lo prometen;
  un 'pending' ya reclamado se cobra igual; `computeInstallBonus`, `installBonusRuleText`; `GET/POST /api/admin/
  install-bonus`). Todos los textos la muestran (cartel, `/sys_install_bonus` con
  `{pct} {tope} {excedente} {regla}`, Información del Servicio). **#189: lo aplica el
  SERVER solo** — `_pendingBonusFor(user, amount)` (bono instalación + % de ruleta) se
  usa en `/api/admin/deposit` (reemplaza el bono del agente si hay pendientes) y en
  `hgcashAutoCarga` (bonus nativo en la misma operación, salvo multicuenta); al éxito
  `_settlePendingBonuses` marca `firstChargeBonusStatus:'used'` y consume el % de
  ruleta. El botón manual "Marcar como usado" sigue para casos raros.
- **Bono WAGER (#226→#227, 2026-11-13; detalle en §4.5b):** cada bono de una carga (instalar app, publicista,
  % de ruleta, historia, lote automático, o el que elige el agente en el modal) y cada regalo sin carga
  (reembolsos, reembolso en vivo, ruleta en $, fueguito, rakeback, nivel VIP, fichas de lote, código de
  bienvenida, Bonificación manual) puede salir como bono normal o como saldo promocional según
  `Config['bonusKind'].flows`. En la carga: depósito normal → promocional suelto aparte (`vip-depwager-*` /
  `vip-hgw-*`) → Transaction `'wager_bonus'` + `deposit.metadata.wagerBonus` + línea `/sys_wager_bonus` +
  nota admin-only (`_wagerAdminNote`). En el regalo: `giftFlow` → `creditPromo` con la reference del regalo →
  su Transaction de siempre con `metadata.creditedAs 'wager'` + nota `/sys_wager_gift_note`.
- **Bono de 1ª carga por PUBLICISTA (#221, 2026-11-03):** `Config['publisherFirstBonus'].rules[]`
  = `{ campaign, enabled, pct, capArs, excessPct, fromDate, scope 'panel'|'all' }`
  (`getPublisherFirstBonusRules`, sin cache; `GET/POST/DELETE /api/admin/publisher-first-bonus`).
  `_publisherFirstBonusRuleFor(u)` devuelve la regla si `acquisitionCampaign` la tiene activa,
  (scope panel) el cliente fue creado desde un panel (`createdByAgent`/`createdByEmployeeId`/
  `acquisitionSource 'manual'`), `createdAt ≥ fromDate` (ART), no está `used` y NO tiene ninguna
  carga real previa. Monto = `computeInstallBonus(amount, regla)` (misma fórmula que el bono por
  instalar). Entra como parte `kind:'publisher'` de `_pendingBonusFor` — PRIMERA y excluyente
  con la parte `install` (el bono por instalar queda pendiente para la carga siguiente) — y
  `_settlePendingBonuses` (con `ctx.parts`) lo marca `used` atómico + Transaction 'bonus'
  `metadata.source 'publisher_first_bonus'` (`appliedOnDeposit`) + nota 🤝; línea al cliente
  `/sys_publisher_first_bonus` (`_publisherFirstBonusClientLine`). Staff ve `user.publisherFirstBonus`
  en `GET /api/users/:id` (banner del chat + sugerencia de Depositar).
- **Bono general de carga (#242, réplica #267/#268/#270/#270b de BUFFALOGIROX, 2026-12-04):** `Config['generalDepositBonus'] =
  { enabled, pct, capArs, excessPct, untilDate, rolloverX, maxBalanceArs }` → `getGeneralDepositBonusConfig()` (sin cache; `active` =
  prendido + % > 0 + antes del fin del día `untilDate` en hora argentina, `_generalBonusUntilMs`). Default APAGADO; para activarlo la
  fecha de fin es obligatoria (máx. ~3 meses) y se apaga sola. Tarjeta "🎉 Bono general de carga" en COMANDOS; `GET/POST
  /api/admin/general-deposit-bonus` (GET cualquier staff de `adminMiddleware`, POST solo `role 'admin'`; el POST valida el rollover
  propio contra `bonus.multipliers` de la plataforma y si no la puede consultar no guarda).
  Se evalúa al FINAL de `_pendingBonusFor(user, monto)`: `computeInstallBonus(monto, cfg)` (pct hasta `capArs`, `excessPct` sobre el
  resto) → ajuste a `bonus.fixed_min/fixed_max` de `girox.getPlatformConfig()` (debajo del mínimo ⇒ sin general; arriba del máximo ⇒
  recorte; `out.generalRangeNote`: un bono fuera de rango hace que 1girox rechace la carga ENTERA) → si es MAYOR que la suma de
  pendientes (publicista, instalar, ruleta, historia) y, sin pendientes, que `_peekAutoPromoAmount` (el % de un lote vigente, sin
  reservarlo) → con `maxBalanceArs` > 0 lee el saldo fresco (`girox.getUserBalance(u,{fresh:true})`, una lectura, tope
  `GENERAL_BONUS_BALANCE_TIMEOUT_MS` = 3 s): saldo ≥ tope ⇒ sin general (`out.generalSkippedNote`); sin respuesta ⇒ va igual sin revisar
  (`out.generalUncheckedNote`) → deja `parts = [{kind:'general'}]`, `generalOnly:true` y `mult` (rollover propio si la plataforma lo
  permite hoy, si no null = el general). Empate ⇒ queda lo de antes. Las notas internas las emite cada llamador con la carga ya acreditada.
  **Siempre bono NORMAL adjunto al depósito:** `'general'` no es un flujo de `bonusKind` (`_wagerPlanFor` devuelve null).
  `_settlePendingBonuses` con una parte `'general'` en `ctx.parts` registra la Bonificación (`_recordAppliedBonusTx` kind
  `general_deposit`, `metadata.source 'general_deposit_bonus'`) y vuelve `['general']` SIN consumir otros pendientes.
  **Carga manual (`/api/admin/deposit`):** `_genYield` = el cajero puso a mano un bono MAYOR que el general ⇒ `_pendUse` vacío: va el del
  cajero (normal o wager) y no se llama al settle (los pendientes siguen vivos); si no, `_pendUse = _pend` y el general pisa al del
  cajero como cualquier pendiente. Con el general aplicado (`_autoBonus && _pend.generalOnly`) no se marca usada la promo del cliente
  (`PromoBonus`) ni el premio del fueguito. Rollover propio ⇒ `bonusMultiplier: _genMult` + `ignoreGlobalRollover:true` y
  `_rolloverNoteText(_genMult)` en el mensaje. **Carga del banco (`hgcashAutoCarga`, hgcash y Finpro):** igual con `_hgPend.mult`;
  multicuenta (`_dupBank`) no llama a `_pendingBonusFor` ⇒ sin general. Un resultado `duplicate` (la transferencia ya había entrado en un
  intento anterior) liquida normal solo si `result.data.wagering.bonus` informa el MISMO bono adjunto que el calculado ahora, o si ahora no
  hay bono adjunto y no informa ninguno; si difiere o no lo informa (`_hgDupUnsure`) registra el informado (o $0), no da el promocional
  (wager) de esa carga, no liquida lote ni pendientes (siguen vivos) y deja un aviso para revisar. `charged = true` se marca apenas la
  plataforma confirma la carga. ⚠️ Decisiones del owner (BUFFALOGIROX, 2026-12-04): un general con rollover sobre un bono activo PISA el
  anterior (lo hace la plataforma) y el general se aplica a toda carga manual, también las "sin transferencia".
  **Correcciones de la auditoría (#242b):** (A) el POST con `enabled !== true` guarda `enabled:false` conservando la config vigente y
  NO valida nada (apagar nunca falla); al prender, el rollover propio se valida con `getPlatformConfig({ force: true })`. (B)
  `_pendingBonusFor(user, monto, { loteEligible })`: con `loteEligible === false` no mira `_peekAutoPromoAmount`; la carga manual pasa
  `false` cuando el cajero tipeó un bono (ahí el lote no se reserva). La del banco no lo pasa. (C) en `hgcashAutoCarga`, un error
  DESPUÉS de que la plataforma confirmó (`charged`) deja el movimiento `auto_charged`/`manual_charged` con `chargeError`
  "ACREDITADA en la plataforma, pero falló el registro local…" (nunca `needs_review`/`error`, que se pueden volver a asignar y cargar),
  suelta un `transactionId` que apunte a una Transaction inexistente, marca el comprobante como usado y emite la nota interna "NO la
  cargues de nuevo"; el cierre diario (`bankCloseService`) la lista como `ambiguo` (acreditada sin `transactionId` y con ese texto).
  (D) en el duplicado dudoso con bono informado se registra la Bonificación de ese monto (`_recordAppliedBonusTx` kind `dup_reported`,
  `metadata.source 'bono_informado_en_carga_repetida'`, `reportedByPlatformDuplicate:true`), salvo que ya exista una Bonificación
  aplicada con el mismo `transfer_id`.
- **Link de acceso de un solo uso** (2026-08-03): el admin general o un DEPOSITOR
  generan `?acceso=<token>` para un cliente (`POST /api/admin/users/:userId/access-link`,
  también desde el alta del panel; regenerar pisa el anterior). En `User` vive SOLO
  el sha256 (`accessLinkHash`). El canje (`POST /api/auth/access-link`, público +
  authLimiter) borra el hash EN EL MISMO findOneAndUpdate (single-use a prueba de
  carreras), fuerza `mustChangePassword` y emite el mismo JWT del login → la PWA
  (auth.js `tryAccessLink`, disparado en el arranque por app.js) guarda el token,
  limpia la URL del historial y `verifyToken()` abre el recuadro obligatorio de
  crear contraseña (estilo WhatsApp claro/oscuro; piso front: 8+ chars con letras
  y números). No hay botón de logout en la app (eliminado a pedido del owner).
  Modos de la landing (`?ir=`, se leen ANTES de limpiar la URL): `casino` abre el casino
  al loguear; `creds` (#198) muestra el recuadro de usuario+clave del fragmento `#lc=`
  y el casino abre al tocar ENTRAR (§4.10).
- **SLA demoras**: reloj en ChatStatus (`delayClockOnUserMessage`/`delayClockResolve`);
  responder (mensaje/comando/carga/retiro/CBU) o cerrar lo resuelve; sobre-umbral →
  ChatDelay. Reporte `GET /api/admin/chat-delays` (solo admin).

## 6. Front-end: PWA cliente y panel admin

### PWA (`public/`)
- Namespace global `window.VIP` (`VIP.config`/`VIP.state` en config.js; módulos IIFE:
  auth, socket, chat, ui, refunds, fire, roulette, reviews, promobonus, notifications,
  withdraw, installbonus, notifsurvey, publisherwelcome, campaign, meta-pixel, apptest,
  app). El orden real de carga está en index.html (el comentario de app.js está viejo).
- **iPhone instalada CON SESIÓN (#207):** iOS no comparte storage entre Safari y la PWA
  instalada. `VIP.auth.installManifestSync()` (solo iOS, fuera de la app, con sesión) pide
  `POST /api/auth/install-token` (hash aparte del access link, 7 días, reutilizable; cache
  `localStorage.vip_install_tok`) y apunta `<link rel="manifest">` a
  `/manifest.json?a=<token>&menu=<modo>`; el server (ruta antes de `express.static`) devuelve el
  manifest con `start_url=/?source=pwa&instal=<token>&menu=…`. Se llama al mostrar el inicio, al
  cambiar el modo de menú y antes de la guía "Instalar App". Al arrancar la app instalada,
  `tryAccessLink()` → `_tryInstallToken()` canjea `?instal=` en `/api/auth/install-token/redeem`
  (si no había `userToken`), guarda `homePanelMode` y sigue con `verifyToken()`. Logout →
  `/api/auth/install-token/revoke` + manifest a `manifest.json`. Cambio de clave (usuario o panel)
  borra el token. Diagnóstico: la PWA manda `POST /api/auth/install-diag` al arrancar en modo app;
  se lee en `GET /api/admin/install-diag` (memoria por instancia + log). Android no cambia.
- **Ruleta diaria (roulette.js, #206/#206b):** celda `#rouletteHomeCard` en el inicio ("¡GIRÁ
  HOY!" / "Girás en Xh Ym" / "+10% · vence …" / 🔒 "Faltan N cargas"; oculta si la ruleta está
  apagada) → `VIP.roulette.open()` pinta en `#rouletteModal` la MISMA rueda del gemelo
  PAUTANUEVAsantino (`_wheelMarkup`: aro con luces, gajos en el orden de `status.prizes`,
  etiquetas radiales, puntero, cubo con el logo) + botón GIRAR + chips de premios +
  "Ganadores de hoy". `spin()` manda `POST /api/roulette/spin`, gira `#wrWheel` 5 vueltas
  hasta `prizeIndex` (4,2 s) y a los 4,4 s muestra el resultado (`_resultFor`: saldo
  acreditado con rollover / % EXTRA con "reclamable 24 h" y botón "💳 Cargar ahora" →
  `enterCasino()` / vencido / sin suerte con cuenta regresiva). Con un giro ya hecho la rueda
  queda parada en su gajo (`_parkWheelAt`). `socket 'rewards_changed'` → `loadStatus()`.
- **SW único**: `firebase-messaging-sw.js` (CACHE_VERSION se bumpea por release —
  ver el valor actual en el archivo) — FCM + caché: `/js/` y `/css/`
  stale-while-revalidate (deploy llega en la SIGUIENTE carga sin bumpear versión),
  `/app.js` y manifest network-first, API/socket nunca. `user-sw.js` es un stub de
  auto-desregistro (no volver a registrarlo).
- **Header del chatScreen** (2026-08-03): [botón Información | menú hamburguesa ☰].
  TODAS las acciones (referidos, soporte con ícono de auricular, notificaciones,
  instalar app, canal, configuración, logout) viven en el desplegable `#mainMenu`
  DENTRO del `<header>`. ⚠️ Los IDs de los botones son los históricos — el JS los
  cablea por id; el inline de FCM reescribe el innerHTML de `#notificationBtn`.
- **Barra de escribir estilo WhatsApp** (réplica de foto del owner): íconos SVG de
  trazo fino sin fondo (`.wa-icon-btn`) — tarjeta = CBU, cámara = foto — + send
  verde. El fueguito NO va ahí: vive en la cabecera del chat (`.fire-topbar-btn`
  en `.chat-topbar`, ids fireBtn/fireStreak intactos). Modo oscuro vía `body.wa-dark`.
- **FCM**: todo el manejo real (getToken 3 tiers, refresh, register-token) está en el
  INLINE de index.html; `window.sendFcmTokenAfterLogin` del inline pisa a propósito la
  de notifications.js. Firebase config duplicada en index.html Y en el SW (cambiar
  ambas). iOS: push solo en PWA instalada.
- SPA sin router: `#loginScreen`/`#chatScreen` + modales. Estado de login en globals
  `window._loginMode` etc. Interceptor global de fetch (auth.js) reabre el modal
  obligatorio ante 403 MUST_CHANGE_PASSWORD.
- Server-side rendering mínimo: `renderIndexHtml` reemplaza placeholders
  (`__META_PIXEL_ID_PLACEHOLDER__`, `__VIP_PUBLIC_BASE_URL_PLACEHOLDER__`,
  `__VIP_CAMPAIGN_CODE_PLACEHOLDER__`) con cache en memoria por proceso.
- **Abrir el casino (#205):** "PÁGINA CASINO AQUÍ" (`#plataformaBtn`) y la entrada del ☰ llaman
  `VIP.ui.openCasinoChooser()` → modal `#casinoModeModal` con dos opciones: **Solo el casino**
  (`enterCasino({noChat:true})`: pantalla completa, burbuja oculta y widget desmontado,
  `VIP.ui._casinoNoChat`) o **Casino + chat para cargar** (`enterCasino({noChat:false})`, el de
  siempre). Las dos son "pestaña dentro de la pestaña": el overlay tiene un ✕ fijo arriba a la
  izquierda (`#casinoCloseX` → `closeCasinoFrame`, que resetea el modo). `enterCasino()` sin opts
  (landing `ir=casino`, invitación tras una carga, reintentos) mantiene el modo si el overlay ya
  está abierto y si no usa chat. El botón del casino se ve en los 3 modos del menú (en `closed`
  queda solo `.dash-play`).
- **Botón CASINO** (`#plataformaBtn` → selector → `VIP.ui.enterCasino()`): login único contra
  1girox. Ver la trampa del pop-up blocker en §4.9. El modal de acceso manual sigue
  existiendo, pero **sólo como camino de respaldo** cuando el SSO falla.
- **Casino embebido a PANTALLA COMPLETA + widget de soporte** (2026-08-19,
  `VIP.ui._showCasinoFrame` y asociadas, todo estilos inline en ui.js): el overlay
  no tiene barra propia (respeta safe-area arriba/abajo en iPhone standalone); una
  burbuja 🎧 abajo a la derecha (con badge de no leídos por MutationObserver sobre
  `#chatMessages`) abre un widget flotante anclado a la esquina con acciones
  rápidas (Depositar → chips de monto, Retirar, Pedir CBU, Ya transferí, Hablar;
  todo termina como mensaje en el chat del cajero vía
  `VIP.ui.casinoQuickAction` — no es un bot) y escapes "Casino aparte"/"Volver al MENÚ
  PRINCIPAL" (= `closeCasinoFrame`). **#202:** agarradera `#casinoDrawerGrip` arriba del widget
  (pointer events, `_setupCasinoDrawerResize`): arrastrar hacia arriba lo agranda y hacia abajo lo
  achica (260px ↔ alto de pantalla − 120); la altura se recuerda por dispositivo
  (`localStorage.casinoDrawerHeight`, se aplica en `_casinoChatMount`). Los globos adentro del
  widget van a 94% de ancho (`#casinoChatDrawer .message` en chat.css, `!important` porque
  responsive.css los deja en 55%/65% en desktop y se veían en media columna).
  ⚠️ El chat real se **MUDA** al widget (placeholders + appendChild de los nodos
  reales `.chat-container`/`.chat-input-container`; mismos ids/listeners/socket) —
  `closeCasinoFrame` SIEMPRE desmonta primero o la pantalla principal queda sin
  chat. El watchdog del iframe se cancela en su `load`. El access-link con
  `ir=casino` (landing vieja, §4.10) abre el casino directo tras loguear; con
  `ir=creds` (#198/#201) el recuadro de credenciales entra al INICIO de la app
  (`VIP.ui.landingEnterApp()`), no al casino.
  Poll de saldo: 90s (era 30s; parte del fix del lag, §4.3).
- **Modales SIEMPRE cerrables (#204, owner 2026-10-20):** `VIP.ui.showModal` pasa por
  `_ensureModalClosable`: inyecta un ✕ sticky (`.modal-xbar > .modal-x`, modals.css) si el
  `.modal-content` no trae un ✕/× propio, cierra al tocar el fondo (`e.target === modal`) y con
  Escape. Excepciones: `MODAL_NO_CLOSE` (hoy solo `changePasswordModal`, que además se protege en
  `hideModal` mientras `passwordChangePending`); un modal puede optar con `data-no-x` /
  `data-no-backdrop`. `.modal` lleva padding con `env(safe-area-inset-top/bottom)` y
  `.modal-content` tope **84dvh** (también `#infoModal`): nunca tapan toda la pantalla y el ✕ no
  queda bajo la muesca del iPhone con la app instalada. Los overlays armados por JS
  (`#profileModal`, `#cashbackModal`, `#reviewModalOverlay`, `#rouletteNeedsAppModal`,
  `#appTestHelpOverlay`, `#notifBlockedModal`) reciben el mismo margen/tope por id con
  `!important` (traen estilos inline); todos ya cerraban tocando afuera. `#landingCredsOverlay` y
  `#casinoOverlay` NO son modales (pantallas completas a propósito). Cartel
  `#installBonusBanner`: en ≤600px apila ícono+título / regla / botón a todo el ancho
  (responsive.css) y el aviso de "única vez" ya no repite la regla.
- **Panel del home con 3 modos** (#199, owner 2026-10-19): `#homePanel.mode-full|mode-refunds|
  mode-closed` (CSS en index.html) elegidos desde la barra `#homePanelToggle` (3 botones
  `.hpt-seg[data-mode]`, app.js `applyHomePanel`). La primera vez arranca en `refunds` (la fila
  de reembolsos + PÁGINA CASINO AQUÍ con el saldo — #201 —, sin tarjeta de usuario ni banners);
  **#203:** el modo que elige el cliente se guarda en `localStorage.homePanelMode` y es el que se
  aplica en los próximos ingresos (por dispositivo, no en el server). `closed` (desde #205) deja
  visible SOLO PÁGINA CASINO AQUÍ + saldo arriba de la barra de modos. `closed`
  esconde todo el panel (quedan RETIRAR + chat). `VIP.ui.setHomePanelMode(mode)` por si otra parte
  necesita abrirlo. El cartel "¡Atención! Verificá tu teléfono" (`#verifyPhoneBanner`) está
  **APAGADO** desde #200 (`refreshVerifyPhoneBanner` lo fuerza oculto; el SMS se exige al retirar).
- **Información del Servicio** (#185): la tarjeta "Bonos en tus cargas" (infoModal) y el
  pie del grid del adServiceModal muestran "Todos los bonos y regalos tienen rollover xN"
  (N = `bonusRollover.x` de `/api/refunds/status`, el efectivo del panel; oculto si el
  global está apagado) + botón que abre `rolloverInfoModal` (explicación del rollover,
  deportes no suma). `VIP.refunds.updateRolloverLabels` / `showRolloverInfo`.
- **🎁 Regalos con código (#191):** botón `#giftCodeBtn` en `.chat-topbar`
  (`.gift-topbar-btn`, cableado en app.js) → modal `giftCodeModal` con pestañas Canjear
  (lista de fichas para RECLAMAR `giftPendingBox` + input → `POST /api/gift-code/claim`)
  e ℹ️ INFORMACIÓN (app instalada / notis / Telegram). `promobonus.js` pinta además la
  card dorada `giftClaimCard` del home (`GET /api/gift/pending`, `VIP.promoBonus.claim`
  → `POST /api/gift/claim` → `VIP.ui.syncBalance`); socket.js la refresca al llegar un
  mensaje del sistema.
- **Registro (#197):** `registerUsername` arranca con el prefijo de `/api/config/access`
  (auth.js lo pide al cargar; vacío a completar si no hay prefijo o falla).
- Duplicados front/back a mantener sincronizados: mínimo retiro $4.999, bono $5.000,
  `VIP.config.PLATFORM_URL` = `https://1girox.com` (respaldo del SSO; también aparece
  hardcodeada en los mensajes `/sys_deposit*`, `/sys_bonus` y `/sys_welcome` sembrados
  en `initializeData()`), defaults de % de reembolso.
- **Perfil del jugador** (recuadro USUARIO → `VIP.refunds.showProfileModal`): nivel
  VIP con barra de progreso + botón de rakeback semanal + reembolsos por período
  (solo %) + escalera completa (viene de `GET /api/vip/status`, no se duplica). El
  rótulo del recuadro muestra la medalla del nivel (`updateDashVipBadge`).

### Panel admin (`public/adminprivado2026/`)
- `admin.js` (~12k líneas), auth mixta: login → Bearer en memoria + cookies httpOnly;
  `checkAdminSession()` (`GET /api/admin/me`) restaura sesión al recargar.
- Roles: admin ve todo; depositor (abiertos/cerrados); withdrawer (solo Pagos);
  comunidad (abiertos/cerrados/comunidad); **publisher_admin tiene vista propia**
  (`#publisherAdminSection`, early-return en setupRoleBasedUI, funciones `pa*`).
- Chat: `renderConversations` con coalescing rAF + delegación de eventos (#91);
  `selectConversation` → `loadUserInfo` → banners (bloqueo, fraude/multicuenta,
  fueguito 30%, tags/notas, payout pendiente con botones pay/other-bank/cancel/
  dismiss/sync, promo bonus). Races protegidas por `activeConversationId` +
  AbortController — **no romper ese patrón**. La cabecera muestra el nivel VIP del
  cliente (`user.vipLevelInfo`, resuelto por el backend) y la tabla de Usuarios la
  medalla junto al nombre. El banner del retiro dice por qué banco sale el pago
  (`bankProvider`), el titular según el banco (`lookupName`) y el COELSA (`fpCoelsaId`) (#218).
- **COMANDOS → "🏦 Bancos automáticos"** (#217, réplica #333/#368 del gemelo): radios de cargas
  (hgcash / Finpro / los dos / ninguno → `hgcash.enabled` + `finpro.enabled`) y retiros
  (`bankProvider`) vía `GET/POST /api/admin/banks` (`loadBanks/saveBanks`); abajo la card 🟡 hgcash
  de siempre (su checkbox "Activar integración" escribe la misma llave) y el bloque **🟣 Finpro**
  (`loadFinproCard`: aviso rojo si la URL es de desarrollo, línea de estado, modo,
  credenciales + bankId + cuenta + CVU + URL base con "🔐 Probar y guardar" / "↩️ Volver a usar
  AWS", #220 "Secreto de firma de los webhooks" + "Otros CVUs nuestros" + caja "🔗 URLs para
  darle a Finpro" (secundario = misma URL para entrantes y salientes; principal = callback), saldo
  + titular del CVU, "🔎 Diagnóstico" = últimas llamadas/token/callbacks/webhooks (contadores,
  último evento/rechazo/entrante)/re-verificaciones/movimientos/pagos, y "Verificar una
  transferencia a mano" = `verify/incoming` sin efectos). "Movimientos del banco" y la bandeja 🏦
  Banco llevan el badge **HG / Finpro** (`bankProviderBadge`, con `webhook`/`verif.` en chico
  según `eventType`) y la lista filtra por banco (`#hgcashMovBank`).
- **Nombres legacy en la API de campañas** (deuda a propósito para no romper el panel):
  el body sigue mandando `jugayganaPassword` y el endpoint se llama
  `POST /api/admin/campaigns/:code/test-jugaygana-creds`, pero adentro se guarda y se
  prueba `giroxApiKey` (el panel valida que empiece con `pk_`). La respuesta del listado
  expone `hasJugayganaCreds` mapeado desde `hasGiroxKey`. El "probar login" ya no
  loguea: consulta un jugador inexistente — 404 = key válida, 401 = key rechazada.
- **Pestaña Cerrados con 48hs PAGINADAS (2026-08-14):** `GET /api/admin/conversations`
  con `status=closed` filtra `lastMessageAt ≥ now-48h` y pagina de a 100
  (`?page=N`, clamp a la última página real; responde `{page, hasMore,
  totalPages}`). Abiertos/pagos/comunidad siguen top-100 por actividad (un
  abierto viejo es trabajo pendiente). Panel: paginador `#closedPager` solo en
  Cerrados (ventana de 6 números + input con Enter), página 1 al cambiar de
  pestaña, y el cache de 30s por pestaña guarda SOLO la página 1 (helper único
  `_setConversationsCache`).
- **Sección Notificaciones** suma las cards "🎁 Lote con regalo" (formulario +
  Validar lista + confirm con conteo real + guía "❓ Cómo funciona"; #191 ids
  `giftBatch*` y funciones `previewGiftBatch` / `sendGiftBatch` / `genGiftBatchCode` /
  `updateGiftBatch{Mode,Type,Audience}UI` / `updateGiftBatchSegHint`: ⚡ automático o
  agente, 1ª carga / todas, franja, rollover, horas de uso, bloque "💰 Fichas con
  RECLAMO" con tilde directo, segmento) y "📤 Lotes
  enviados" (`loadNotifBatches` / `toggleNotifBatchDetail`: historial con resumen por
  lote — canjearon / cargaron con el bono / activos / vencidos; fichas acreditados / sin
  reclamar — progreso en vivo y detalle por usuario, cap 400 filas). Banner del chat
  `chatPromoBonusBanner` (`loadChatPromoBonus`): verde "BONO VIGENTE" con Marcar usado o
  celeste "⚡ BONO AUTOMÁTICO" con ✕ Cancelar. Listener socket `security_alert` → toast rojo.
- **Sección "📊 Datos 2.0"** (cohortes de retención): `GET /api/admin/datos2?days=N`
  (7..90) — camadas por día ART de registro, retención D1/D3/D7/D14/D30 por
  última carga con ELEGIBILIDAD por edad (celda "—" si la camada no cumplió esa
  edad), desglose pauta/agente/orgánico, $/nuevo y c3Pct10d; tablas con
  semáforo + "🎯 Rendimiento por campaña" (publisher de Campaign). Botones
  "❓ Cómo leer esta hoja" en Datos y Datos 2.0 (guía compartida).
- **Sección Transacciones** (`GET /api/admin/transactions`, paginado + resumen por
  aggregation sobre el rango sin filtro de tipo): tarjetas Depósitos / Retiros /
  Bonificaciones / Reembolsos / Reembolso en vivo / Referidos / Fueguito / Ruleta /
  Rakeback / Nivel VIP y **"Total regalos (no cargas)"** (`summary.gifts` = todo lo
  que no es deposit ni withdrawal — lo que en 1girox va como Bono); filtros por tipo
  incluyen roulette, rakeback, vip_levelup y `cashback` (= `type:'bonus'` +
  `metadata.source:'instant_cashback'`, separado de Bonificaciones en el resumen y
  en el filtro); etiquetas en `getTransactionTypeLabel` / `_txIsCashback` (tipo
  nuevo ⇒ sumar etiqueta + botón + case del resumen).
- **Ruleta diaria** (#188/#206, igual que el gemelo): card verde "🎰 PREMIOS DE LA RULETA DIARIA"
  (`drCfgCard`: ACTIVADA · cargas mínimas · …en los últimos N días · exigir app · filas
  etiqueta/tipo/valor/peso/rollover · "Probabilidades →"; `loadDailyRouletteCfg/drAddPrize/
  drUpdateOdds/saveDailyRoulette`, guardar solo admin general), budget diario, probar giro (muestra el
  %), "🧪 REINICIAR RULETA PARA UN USUARIO" (`resetRouletteUser`), "🔄 REINICIAR RULETA DIARIA" con
  checkbox de aviso, cards "% EXTRA aplicados / ganados · vencidos" y "$ Bono por % EXTRA", tabla por
  día con "% aplic./ganados" y "$ Bono %", historial con 🎁 % PENDIENTE (vence) / ✅ % APLICADO ($bono
  sobre carga · fecha · quién) / ⌛ % VENCIDO. Chat: banner violeta "RULETA DIARIA: X% EXTRA" con
  "vence …", "Marcar aplicado" y 🧪 Reiniciar (prueba) (`resetChatRoulette`, solo admin general).
  Transacciones: sub-etiqueta de ORIGEN bajo el tipo (`getTransactionSourceLabel`) y filtro 🎡 Ruleta =
  premios en saldo + % aplicados. **Config → "📲 Bono por instalar la
  app"**: pct / tope / % excedente con ejemplo. **Modal Depositar:** bloque de bonos
  pendientes que pre-carga "Monto de Bonificación" (`renderDepositPendingBonus`, usa
  `window._chatUserInfo` del chat abierto).
- **Config → "🤝 Bono de 1ª carga por publicista (derivados)"** (#221, solo admin general): select de
  campaña, %, tope, % excedente, "desde", alcance, activa, ejemplo y tabla de reglas con lo cobrado
  (`loadPublisherFirstBonusCfg` / `savePublisherFirstBonusRule` / `editPublisherFirstBonusRule` /
  `deletePublisherFirstBonusRule`). Chat: `renderPublisherFirstBonusBanner` (🤝 pendiente / gris usado,
  sin botón: se consume solo con la carga); `renderDepositPendingBonus` lo sugiere primero y oculta el
  de instalar si los dos están. Transacciones: origen `publisher_first_bonus`.
- **Config → "🔤 Prefijo de los usuarios nuevos"** (#197, solo admin general): input + ejemplo
  en vivo; `USERNAME_PREFIX` global de admin.js (de `/api/config/access`), `.usernamePrefixTxt`
  en los hints de las altas. **Config → "🔗 Webhooks salientes"** (#197): lista con último
  resultado / en cola, editor (`webhookEdit/Save/Delete/Test/CopyFormat/GenSecret`,
  `whAuthMode`), publicistas de `Campaign.distinct('publisher')`, formato completo plegado.
- **COMANDOS → "🎟️ Tipo de bono: normal o wager"** (#226→#227; guardar solo admin general): `bkEnabled`,
  `bkFlowsDeposit` y `bkFlowsGift` (un select `.bk-flow[data-flow]` por bono), `bkFallback`, `bkWarnings`,
  "🔎 Consultar 1girox" (`bkTest` → `bkPlatform`: motor, wager/API habilitados, tope, saldo promocional de
  un cliente). Funciones `loadBonusKindCfg` / `saveBonusKind` / `bkTest`. **Modal Depositar:**
  `#depositBonusKindGroup` (oculto con el wager apagado) con `setDepositBonusKind` / `getDepositBonusKind` /
  `loadDepositBonusKind`: en "Bono wager" la bonificación de los botones de % sale como promocional;
  `handleDeposit` lee `data.wager {granted, amount, fallbackOk, byAgent, error}`. **Transacciones:** filtro y
  etiqueta `wager_bonus`, tarjeta `summary.wagers` (fuera de `gifts`), sub-etiquetas "🎟️ + $X de bono wager"
  (carga) y "🎟️ como wager" (regalo con `metadata.creditedAs 'wager'`). **PWA:** `#userWagerRow` debajo del
  saldo (`VIP.ui` `updateWagerDisplay`, solo si `wager > 0`).
- **Config → "🎯 Rollover GLOBAL de bonos"** (solo admin general, #184): switch + botones
  x0/x2/x3/x5/x10 (los no permitidos por la plataforma en gris con ⚠️), hint con el
  efectivo y aviso de `snapped`. Banner "POSIBLE MULTICUENTA" del chat: señales 📱 ☎️
  🏦 🧾 🌐.
- **Config → "📉 Reembolso en vivo"** (solo admin general): on/off, %, rollover
  (validado contra `bonus.multipliers`), mínimo y tope diario. En la PWA el cliente
  lo ve como botón en el modal 🎁 Reembolsos y como recuadro en el perfil
  (`refunds.js`: `loadCashbackStatus` / `showCashbackModal` / `claimCashback`).
- **🏦 Banco** (#183): nav para admin/depositor/withdrawer (badge = pendientes). Tabs
  Pendientes/Hoy/Otro día (filas en vivo por socket `bank_movement`), Bajadas (modal +
  destinos guardados; crear solo admin|withdrawer), Cierre (tiles + diffs resolubles). El
  modal Depositar tiene el bloque "¿De dónde viene la plata?" (transferencia pendiente /
  otro banco / sin transferencia) que alimenta `movementId`/`origin` de `/api/admin/deposit`.
  Funciones globales con los MISMOS nombres que el gemelo (bankSetTab, loadBankTray,
  openBankAssign, bankAssignConfirm, bankLink, bankResolve, bankReopen, openSweepModal,
  submitSweep, openBankClose, bankCloseResolve, getDepositOrigin…).
- `admin-sw.js` (v41, scope /adminprivado2026/ — vive en `public/admin-sw.js`):
  network-first no-store para el shell.
- Servido por handlers propios con cache en memoria (`readFileCached`) + ADMIN_HOST
  check opcional; el catch-all bloquea todo otro path bajo /adminprivado2026/.
- Secciones "Automatización" y "Estrategia de bonos" están marcadas "No se usa" en el
  sidebar pero siguen funcionales (candidatas a limpieza con el owner).
- La sección "Base de Datos" fue ELIMINADA por completo (2026-07-09): era inalcanzable.

## 7. Motores automáticos / crons (todos `setInterval` en server.js — corren en CADA instancia)

| Motor | Frecuencia | Estado | Idempotencia |
|---|---|---|---|
| `_sorteoTick` (puntos, tickets, huellas y revelados de los sorteos, #243) | 1 h (1ª a los 3 min) | **APAGADO por default** (`featureFlags.sorteos` + `Config['sorteos'].enabled`) | lock con dueño `Config['srtlock_tick']` (descansa 50 min) + índices únicos de `SorteoTicket` + acta por campo condicional |
| `_sorteoNudgeTick` (aviso semanal de sorteos, #243) | 10 min (actúa lunes 10/12/19 h ART) | **APAGADO por default** (ídem + `nudge.enabled`) | lock `srtlock_nudge` + `Config['sorteonudgelast']` por día/franja |
| `_runNotifRulesEvaluator` (reglas push) | 5 min | **APAGADO por default** (#208: corre sólo con `featureFlags.legacyNotifs` ON) | lastFiredAt + ventana |
| `_runEncuestaTick` | 5 min | **APAGADO por default** (#208: sólo con `legacyNotifs` ON); bonos apagados (`bDays=[]`) | EncuestaFire.slotKey único |
| `_runInactividadTick` | 6 h | **APAGADO** (`INACTIVIDAD_DISABLED=true`) | InactividadFire.fireKey único |
| `_runBonusStrategy` | 10 min | **APAGADO** (`BONUS_STRATEGY_DISABLED=true`) | step en StrategyEnrollment |
| `_runDueSchedules` (ScheduledNotif) | 60 s | **APAGADO por default** (#208: sólo con `legacyNotifs` ON) | lastRunAt |
| `_pollPayingPayouts` | 45 s | activo (confirma pagos si el webhook no llegó; #218: los `paidVia 'finpro'` van por `_finproSyncPayout`) | handlePayoutStatusWebhook idempotente |
| `_finproReverifyTick` (#219) | 2 min (+75 s tras el arranque) | activo con Finpro ON | claim atómico por comprobante (`finproVerify.nextAt` se corre antes de consultar); hasta 90 min por comprobante; `resolved` si ya hubo depósito del mismo monto |
| `_loadFinproCredentials` / `_refreshFinproAccount` (#217) | 60 s / 10 min | activo | solo lectura (credenciales → memoria; titular de nuestro CVU) |
| `_runVipTick` (niveles VIP) | 30 min | activo (se apaga desde el panel: Config → "Niveles VIP", flag `vip_levels_disabled` en Config, SOLO admin general — sin cache a propósito para que aplique al instante en todas las instancias) | buckets con `$set` idempotente + bono con reference `vip-lvl-*` (la plataforma dedupe) |
| `_runVipSweepCheck` (sweep VIP) | 1 h (corre a las 05 ART) | activo | claim atómico por día en Config (`vip_sweep_day`) → instancia única |
| `_runFcmPrune` | 24 h | activo | flag anti-overlap en memoria |
| `_runDailyCloseTick` (cierre diario del banco, #183) | 5 min (corre 1×/día desde las 00:05 ART) | activo | claim `Config['dailyclose_last']` + DailyClose único por dateKey |
| `_processNotifBatchQueue` (lotes con regalo) | 45 s (+ setImmediate al crear un lote) | activo | claim atómico por recipient (`findOneAndUpdate` posicional a 'sending'; un 'sending' colgado >10 min se re-reclama solo) + reference `vip-nbatch-*` — reanudable tras deploy y multi-instancia safe |
| `fbAdsWebhook.startWorker` | 5 min | activo | nextRetryAt |
| `outboundWebhook.startWorker` (webhooks salientes, #197) | 5 min (1er tick al minuto) | activo | `OutboundWebhookQueue.nextRetryAt` + `event_id` estable (el receptor dedupe por `X-Webhook-Id`) |
| Limpieza mensajes >3d | 6 h | activo (red de seguridad del TTL) | deleteMany |
| `_storyAutoTick` / `_storiesRepeatTick` (#210) | 5 min / 1 h | **OFF por default** (flag `stories`) | `Story.autoKey` único |
| `_journeyTick` (recorrido, #211) | 20 min (corre 17–19 h ART, 1×/día) | **OFF por default** (flag `notifCenter` + `notifCenter.journey`) | `_cronClaim('journey')` + `journeyLast.day` + `User.journey.sent` |
| `_refundReminderTick` (#211) | 15 min (11–21 h) | **OFF por default** (flag `notifCenter`) | `_cronClaim('refundremind')` + `refundRemindLast.slots` |
| `_weeklyReviewTick` (#211) | 30 min (lunes 10–14 h) | **OFF por default** (flag `notifCenter`) | `_cronClaim('weeklyreview')` + `weeklyReview.weekKey` |
| `_autopilotTick` (#211) | 3 h (1º a los 5 min) | **OFF por default** (flag `autopilot`) | `ScheduledCampaign.autoKey` único sparse |

Migraciones one-shot: patrón flag en Config (`migration_*_done`) en `initializeData()`.
El backfill de `usernameLower` corre en CADA arranque (idempotente) y setea
`_usernameLowerReady`.

## 8. Convenciones importantes

- **Mensajes automáticos al usuario** → `renderSystemCommand(name, fallback, vars)` y
  sembrar el comando en `systemCmds` de `initializeData()`. Respuesta VACÍA en el panel
  = "no enviar" (null). Variables: montos como `${amount}` en el template y se
  reemplaza `{amount}` (el `$` queda como signo); texto como `{username}` sin `$`.
  **Todo mensaje que avise un BONO acreditado lleva la nota del rollover (#186):**
  variable `{rollover}` = `_rolloverNoteText(x)` con `x` = `r.rolloverApplied` del
  cliente de la API (o `applyGlobalRollover(flow)`); vacía con x0. Los mensajes
  armados en código usan la versión corta (`{ short: true }`) en toasts.
- **Identidad**: `user.id` (uuid), no `_id`. Username case-insensitive →
  `findUserByUsernameCI` (indexado + fallback), NUNCA regex nuevo.
- **periodKey**: `YYYY-MM` (referidos y VipWagerMonth); RefundClaim usa
  `daily:YYYY-MM-DD` / `weekly:YYYY-MM-DD` / `monthly:YYYY-MM` /
  `rake:YYYY-MM-DD` (lunes de la semana del rakeback VIP).
- **Montos 1girox: PESOS.** Se envían tal cual (2 decimales), y los balances y el netwin
  del panel vuelven en pesos. **NO multiplicar ni dividir por 100** — el ×100 de
  centavos era de JUGAYGANA y ya no existe.
- **Toda operación de plata lleva `reference`** estable y persistida (§4.4). Reintento
  ⇒ MISMA reference. Chequear `result.duplicate` antes de dar un pago por bueno.
- **Todo lo fire-and-forget** (tracking, comprobantes, fanout, SLA) va en try/catch y
  JAMÁS frena la respuesta al cliente — mantener ese patrón.
- **Crédito de plata al cliente = RESERVAR ATÓMICO ANTES de acreditar** (nunca acreditar
  y limpiar el flag después → TOCTOU/doble cobro). Patrón: `findOneAndUpdate` con guard
  del flag (ruleta, bono instalación, fueguito claim-reward) o `create` con índice único
  (reembolsos). Si el crédito falla, revertir la reserva. Ver #96.
- **Endpoints muertos**: se eliminan con comentario-lápida y rollback `git revert`.
- **Validación local**: sólo `node --check` (no hay node_modules en Tails).

## 9. Trampas / "no rompas esto"

- **Dos bancos con API (#217)**: hgcash y **Finpro** comparten `BankMovement` y TODO el
  pipeline de matcheo/auto-carga (`hgcashMatch*`, `hgcashAutoCarga`, `HgcashCharge`, bandeja y
  cierre del #183). Un cambio en ese pipeline afecta a los dos. Cada movimiento se gatea con la
  config de SU banco (`_bankCfgForMovement`); los retiros salen por `Config['bankProvider']`.
  **Entrantes de Finpro = webhook primero (#220)**: `POST /api/finpro/webhook` necesita
  `req.rawBody` (el `express.json({ verify })` global: no cambiar el parser) y un secreto
  (panel/SSM) — sin secreto en prod se rechaza y la carga depende del comprobante (verify). La
  MISMA URL atiende entrantes y salientes; un Cliente API puede tener varios CVUs
  (`finpro.ourCvus()`: no asumir uno). Dedupe por `fp:<notification_id>` + coelsa: nunca dos
  movimientos para la misma transferencia. Ni webhook ni verify informan reversiones. **Un pago Finpro =
  un `process_id`**: nunca generar uno nuevo si el anterior fue aceptado (`fpAccepted:true`) ni
  reintentar a ciegas tras un timeout (el poll decide). **Secuencial por CVU** (2454). **Token 1 h**
  (`x-access-token` solo en `accounts/information`; el resto va solo con key/secret). **URL default
  = DEV**. `finproService.js` es copia 1:1 del gemelo AUTOGIROXcompartido: no divergir.
- **DOS `connectDB`**: el real es `config/database.js`; el de `src/models/index.js` NO
  se usa. No definir schemas en config/database.js.
- **Secrets por SSM**: no leer `process.env.X` al require; lazy getters. Los módulos
  `girox*` ya siguen ese patrón (getters + cliente HTTP on-demand); los 4 clientes
  viejos congelaban `process.env` en consts de módulo — no copiar ese patrón.
- **Código muerto de JUGAYGANA**: `jugaygana.js`, `jugaygana-movements.js`,
  `jugayganaService.js`, `jugayganaPublisherSessions.js`, `referralRevenueService.js` y
  `jugayganaUserLinkService.js` siguen en el repo pero **nadie los importa** (sólo se
  importan entre ellos y desde `scripts/_archive/`). Están para revertir. No agregarles
  llamadas nuevas ni "arreglarlos".
- **Montos en PESOS** — el ×100 murió con JUGAYGANA (§8).
- **`reference` = plata** (§4.4): repetida entre operaciones distintas ⇒ la segunda NO
  se acredita (vuelve `duplicate:true`); cambiada entre reintentos del mismo pago ⇒ se
  paga dos veces. La del reembolso sale del **periodKey**, no del RefundClaim.id (si
  saliera del id, el reintento tras un fallo falso pagaría doble).
- **Retiros: validar contra `available`, no `balance`** — el rollover está activo en
  1girox y parte del saldo puede estar bloqueado (§4.5).
- **Reembolso EN VIVO (2026-09-11):** la base descuenta TODO lo regalado, incluidos
  los propios reembolsos cobrados (§3.2 de la espec) — no "arreglar" eso pensando
  que es doble descuento. Todo regalo nuevo tiene que quedar en Transaction con un
  tipo de `CASHBACK_GIFT_TX_TYPES` (o en `deposit.bonus`) o se reembolsaría. La
  Transaction 'bonus' aparte de la carga con bonus va con `metadata.source:
  'deposit_bonus'` (si no, se contaría dos veces). `User.cashbackCarryNet` puede
  ser negativo a propósito. No cambiar `CASHBACK_STATS_EPOCH` (2026-07-31) ni el
  orden del plegado sin releer §3.4.
- **Rollover GLOBAL (#184):** un flujo de bono NUEVO no tiene que resolver el rollover
  a mano — pasa por `creditGift`/`creditUserBalance`/`depositToUser` y el cliente lo
  aplica. Lo único a decidir es si es un BONO (global) o plata del cliente
  (`ignoreGlobalRollover:true`, como referidos y devoluciones). Un rollover que se
  muestre al cliente sale de `applyGlobalRollover(...)`, nunca del valor crudo del
  flujo. Un regalo NUEVO tiene que seguir escribiendo Transaction con tipo de regalo
  (base del reembolso en vivo). Test en frío: `node scripts/test-rollover-multicuenta.js`.
- **Lotes con regalo (#191):** el % automático de un lote NUNCA se suma a otro bono
  automático ni al bonus del agente (una carga = UN bono automático: bono app → ruleta
  → lote); se reserva con `claimAutoPromoPercent` DESPUÉS de toda validación que pueda
  cortar la request y se revierte si la carga o el bono adjunto fallan. Un flujo de
  carga nuevo tiene que repetir el patrón reserva → crédito en la MISMA operación →
  settle/revert. Las fichas con RECLAMO no se acreditan al enviar: solo en
  `POST /api/gift/claim` (reserva atómica `claimedAt`). El marcado genérico del
  PromoBonus en la carga manual con bonus del agente excluye los lotes auto de "todas
  las cargas" (`$nor`).
- **Bono WAGER (#226→#227):** (a) el wager se da SOLO con `girox.creditPromo` (promocional suelto); NUNCA con
  `wager_percent`/`wager_amount` adentro del depósito (con el motor "unificado" se vuelven bono real retirable);
  (b) la reference del promocional sale de la carga o del regalo (`vip-depwager-<txId>`, `vip-hgw-<movimiento>`,
  o la reference propia del regalo): otra reference en un reintento = wager doble; (c) respaldo con bono normal
  SOLO ante rechazo 4xx — un fallo transitorio pudo haber acreditado; (d) en una carga el promocional no va en
  `deposit.bonus` ni en un tipo de regalo (`'wager_bonus'` queda fuera de los reportes a propósito); (e)
  `_settlePendingBonuses` con `ctx.kinds` marca solo lo entregado; (f) referidos y devoluciones de retiro nunca
  llevan `giftFlow`; (g) un regalo nuevo sin `giftFlow` simplemente sale siempre normal (no rompe nada).
- **Bonos pendientes en la carga (#189/#206/#221):** toda parte nueva de `_pendingBonusFor` tiene que
  (a) marcarse usada en `_settlePendingBonuses` leyendo `ctx.parts` (los callers pasan las partes de ESA
  carga: no asumir que todo lo pendiente se aplicó — el bono por instalar queda sin aplicar cuando entró
  el de publicista), (b) dejar su Transaction 'bonus' por `_recordAppliedBonusTx` con un `kind` propio y
  (c) sumar su etiqueta en `_pendingPartLabel` y en `getTransactionSourceLabel` del panel.
- **Regalos = bono 0 "regalo directo", NO depósito** (2026-09-07, §4.5): reembolsos,
  ruleta, rakeback, bono VIP y comisiones van por `creditUserBalance` SIN multiplier
  → `/bonus` con `multiplier: 0` (figuran como Bono en el panel de 1girox), con
  fallback automático a depósito libre y misma reference. NO volver a llamar
  `depositToUser` para un regalo (saldría como "Carga"). Un `multiplier` explícito
  >0 en `/bonus` puede quedar "a reclamar" y PISA un bono activo — sólo donde ya
  se hace (welcome code cash, lotes, Bonificación del panel).
- **Rate limit 60/min es POR INSTANCIA** (`GIROX_MAX_RPM`, default 55): con N instancias
  el techo real es N×55. Si aparecen 429, BAJAR el valor (§4.3).
- **Los reportes NO son la Partner API**: `giroxReportsService` scrapea el panel
  `admin.1girox.com` con un Bearer de sesión. Es lo más frágil que tenemos y de ahí
  dependen reembolsos y comisiones de referidos (§4.6). El netwin es **sólo casino**
  (`GIROX_NETWIN_SCOPE`).
- **Sin `User.giroxUserId` no hay reembolso ni comisión** para ese usuario. El buscador
  del panel hace LIKE: la coincidencia tiene que ser EXACTA o se le paga a otro (§4.6).
- **Pushes que mencionan la ruleta diaria** (2026-09-07 → #206): el candado `isRouletteText`
  (inicio de las 5 funciones de envío de `notificationService`, `blocked:'roulette'`) y las
  migraciones de reglas/plantillas del seed del boot **solo actúan con la ruleta APAGADA**
  (`Config['dailyRoulette'].enabled === false`): `getDailyRouletteConfig()` llama
  `setRouletteActive(enabled)` al boot, cada 5 min y en cada status/giro. Con la ruleta ACTIVADA
  las pushes pasan (incluido el aviso de "Reiniciar ruleta").
- **Message TTL 3 días; Transaction permanente.** Snapshot en ChatDelay por eso.
- **ChatStatus se crea con actividad**, no al crear el usuario.
- **Atribución de publicista** se fija al registrar; el login NO la cambia. El referido
  (`?ref=`) tiene prioridad sobre publicista en el front.
- **publisher_admin**: endpoint nuevo para ese rol ⇒ sumarlo a
  `PUBLISHER_ADMIN_ALLOWED_PATHS`.
- **`adminMiddleware` deja pasar 4 roles** — todo endpoint sensible re-chequea
  `role==='admin'` explícito (patrón #80; los CRÍTICOS ya están cerrados).
- **Tope 30% en bonos automáticos** (owner 2026-07-08): cap de lectura en
  `_getActivePromoBonus`, validaciones ≤30 en configs, plantillas bono_50/100
  eliminadas + guard en `_runStrategyLaunch`. Los botones manuales +50/+100 del modal
  de depósito QUEDAN (herramienta del agente).
- **Multi-instancia**: crons corren en cada instancia — la idempotencia vive en los
  índices únicos (slotKey, fireKey, chargeKey, userId+dateKey) — ahora reforzada por la
  `reference` de 1girox del otro lado. No dropearlos. La blacklist JWT de
  src/middlewares/auth.js, `generalLimiter` y el limitador de RPM de `giroxService` son
  por-instancia.
- **USERS_LIST_FIELDS** (`GET /api/admin/users`) y la proyección de
  `AUTH_USER_FIELDS` (authMiddleware): campo nuevo consumido ⇒ sumarlo al select.
- **onclick inline** en panel y PWA dependen de `window.*` — no renombrar exports sin
  actualizar los strings. En `renderUsers` las comillas SIMPLES del onclick con JSON
  son a propósito.
- **CACHE de assets por proceso** (`readFileCached`, `_indexHtmlBase`,
  `_adminHtmlRendered`): index.html/admin.js/css se leen 1 vez por proceso — cambios
  llegan con el redeploy (que reinicia). No agregar contenido dinámico por-request al
  HTML sin pasar por `renderIndexHtml`.
- **Firebase config duplicada** (index.html + firebase-messaging-sw.js) y VAPID key en
  el inline: cambiar en ambos lados.
- **Vínculos banco↔carga (#183):** una transferencia = UNA acreditación. Cualquier flujo
  nuevo que acredite plata que entró por hgcash **o Finpro** tiene que dejar `BankMovement.transactionId`
  + `chargeSource` y `Transaction.metadata.movementId` (o `origin:'otro_banco'`), o el cierre
  diario lo marca como diferencia (#247: el cierre también reconoce el vínculo desde el lado del
  movimiento — `BankMovement.transactionId` = id de la carga — y persiste `metadata.movementId`).
  La carga asignada SIEMPRE va por `hgcashAutoCarga({assign})`
  (nunca un `depositToUser` suelto: perdería el candado por coelsa y la reference `vip-hg-*`).
  `_emitHgcashUpdate(kind, movementId)` con movementId para que la bandeja se actualice en vivo.
  Nombres de modelos/endpoints/funciones del panel = los del gemelo AUTOREEMBOLSOS (#155):
  no renombrar, así los parches se portan 1:1.
- **Webhooks salientes (#197):** un flujo nuevo de registro o carga tiene que llamar
  `outboundWebhook.notify(...)` (fire-and-forget) al lado de su `fbAdsWebhook.notify`; el
  `event_id` sale del id de la Transaction/payout (estable entre reintentos). El payload NO
  lleva username a propósito (#344 del gemelo). El secreto se cifra con la clave de #192: si
  cambia `JWT_SECRET`, los destinos quedan `decryptError` y hay que recargar el secreto.
- **`Campaign.hasGiroxKey` es un espejo** de `giroxApiKey` (que es `select:false`):
  cualquier camino que escriba o limpie la key TIENE que actualizar el booleano, o el
  panel muestra el badge equivocado.
- **Trampa del pop-up blocker en el botón CASINO**: la pestaña se abre ANTES del fetch,
  dentro del gesto del usuario. Mover el `window.open` después del `await` rompe el SSO
  en mobile (§4.9).
- **`GET /api/movements` quedó sin backend**: la Partner API no expone historial de
  apuestas/movimientos, así que `girox.getUserMovements()` devuelve siempre
  `not_supported` (explícito a propósito, para fallar claro en vez de con un TypeError).
  El endpoint responde 400. Si alguien lo necesita, hay que pedirlo a 1girox o sacarlo.
- **`_communityRecommendCard` (roulette.js)**: feature pedida por el owner que nunca
  se conectó — lee `VIP.state.communityLink*` que nadie setea (el wiring real de
  comunidad es `loadCommunity()` inline → `/api/config/community`). Es MEJORA
  PENDIENTE (reconectar seteando VIP.state desde loadCommunity), no código muerto.
- **`checkUsernameAvailability` (PWA)**: existe pero no se dispara — mejora pendiente.
- **vercel.json es un artefacto** de un deploy anterior; el deploy real es AWS EB.
- **Env DB_PASSWORD ya no se usa** (sección Base de Datos eliminada 2026-07-09).

## Cronograma de campañas programadas (#195, réplica del #190 de AUTOREEMBOLSOSjygactivo)

- **Modelo `ScheduledCampaign`**: `payload` = body exacto del POST de lotes, `parts[]` (tandas con
  `runAt`/`status`/`usernames`/`batchId`), `paused/cancelled`. Estado de la campaña derivado al leer.
- **`_createNotifBatchFromBody(body, user)`**: el cuerpo del `POST /api/admin/notif-batches` (stub de
  `res` → `{http, body}`). El endpoint y el programador llaman a la misma función: toda validación o
  efecto nuevo del lote va AHÍ.
- **Motor `_schedTick`** (setInterval 60 s en cada instancia): claim posicional
  `parts.$.status scheduled→sending`, crea el lote, marca sent/error; tanda colgada >15 min → error.
  Tandas: audiencia resuelta una vez y repartida sin repetir; cada tanda = lote `list`.
- **Rutas** `/api/admin/cronograma*` (+ `/api/admin/cronograma-report?month=`). `/api/admin/campaigns`
  es de publicistas: no reusar.
- **Rangos de audiencia**: `audienceDaysMax` / `dateFrom`+`dateTo` en `_resolveNotifBatchSegment` (3 bases).
- **Panel**: sección 📅 Cronograma (calendario, lista con acciones, edición, comparativo semanal) +
  bloque "📅 Cuándo sale" en el formulario del lote.
- **#196 (réplica #191):** `kind:'push'` en ScheduledCampaign = aviso del compositor, enviado por
  `notificationRoutes.sendBatchPush` (wrapper de `POST /api/notifications/send-batch`) en chunks;
  `manual:true` = envío a mano registrado por `setPushLogHook`. El `GET` del cronograma suma lotes
  enviados a mano y ocurrencias de ScheduledNotif como ítems de sólo lectura.

## 10. Interruptores de funciones y modo de registro (#208, réplica de PICAROJA30)

- **`src/services/featureFlags.js`** — `Config['features']` = `{ datosIa, fraudRadar, notifCenter, autopilot,
  stories, legacyNotifs, sorteos, dniCbu, sharedLedger }`, **todo `false` por default**, cache 30 s por proceso. `isOn(name)`, `getAll()`,
  `set(patch, by)`. Rutas `GET/POST /api/admin/features` (POST solo admin general). Hooks `onFeaturesChanged(fn)`
  en server.js (p. ej. limpiar lo que una función programó al apagarla). Panel: COMANDOS → "🧩 Funciones"; los
  `.nav-item[data-feature]` se esconden si el flag está OFF (`applyFeatureNav`). Regla: **toda función replicada de
  PICA ROJA consulta su flag** en sus rutas (responder 404/`{ok:false}` apagada) y al principio de cada cron.
- `legacyNotifs` = el sistema automático anterior de esta página (reglas, encuesta, estrategia programada). Los envíos
  manuales no dependen de él.
- **Registro:** `Config['registrationMode']` `'open'|'invite'` (`getRegistrationMode`, `_inviteOnlyBlocks`). En
  `invite`, `/api/auth/register` y `/api/auth/send-register-otp` → `403 INVITE_ONLY` salvo código de referido real o
  campaña activa. Aviso `/sys_register_invite`. `GET /api/config/access` (público) publica `registrationMode`,
  `registerInviteText` y `features.stories`; la PWA pone `body.reg-invite`.

### 10.1 Alertas de estafa y Datos IA (#209)

- **Alertas de estafa:** `src/services/fraudRadar.js` (`scan(deps,{days})`, `caseFile(deps,userId)`, `RULES`). Rutas
  `/api/admin/fraud/alerts|case/:id|review/:id`, gate `_fraudGate` (flag `fraudRadar` + admin general). Campos de
  `User`: `fraudFlags`, `fraudNotes`, `fraudReview{status legit|watch|null,by,at,note}`, `lastDevice`, `deviceIds`.
  Un cliente `legit` no vuelve a aparecer. Usa `PendingPayout`, `BankMovement`, `Transaction` y las stats batch de 1girox.
- **Datos IA:** `src/services/datosIaService.js` (`analyze`, `compare`, `project`, `review`, `dailyRetained`,
  `dayTotals`, `dateKeyART`; cache 5 min por proceso), modelos `AppSession` (TTL 180 d) y `DatosIaSnapshot` (TTL 2 años).
  `app.use('/api/admin/datos-ia')` = flag `datosIa` → admin general → clave (`Config['datosIaPinHash']`, header
  `x-datos-pin`, 423/429). Config: `datosIaPinHash`, `usdtRate`, `adSpend`, `adSpendTotal`, `otherPageStats`,
  `projectionCalibration`. `POST /api/activity/ping` (rol user) arma las sesiones y escribe `lastDevice`/`deviceIds`;
  apagado ⇒ `{ok:false, off:true}`. Cliente: `public/js/activity.js` + `window.VIP_DEVICE` (index.html).

### 10.2 Historias (#210)

- Modelo `Story` (`src/models/Story.js`; `autoKey` único sparse, `mediaData` y `autoImg` con `select:false`; TTL no: vencen
  por `expiresAt` pero quedan en el panel). `User.storyBonus`.
- Rutas cliente: `GET /api/stories/public` (sin sesión), `GET /api/stories/active` (`off:true` si está apagado),
  `POST /api/stories/:id/view|click|react`, `GET /api/stories/:id/auto.svg|media`, `POST /api/stories/:id/claim-bonus`,
  `GET /api/stories/bonus`. Admin: `/api/admin/stories*`, `/api/admin/stories-autopilot*` (admin general). Gate `_storiesGate`.
- Motor: `_storyAutoTick` (5 min), `_storiesRepeatTick` (1 h); plan del día = `storyAuto.planDay(dayKey, matches, ctx)`;
  fotos = `storyImage.renderSvg(spec)` servidas en `/auto.svg` (CSP estricta). `STORY_IMG_VER` fuerza rearmar las fotos.
  Config: `storiesConfig`, `storyAutoMatches`, `storyGamesSnapshot`, `storyAutoDiag`.
- Bono de historia en la carga: parte `story` de `_pendingBonusFor` + `_consumeStoryBonus` en `_settlePendingBonuses`
  (Transaction 'bonus' con `metadata.source 'story_bonus'`). Un flujo de carga nuevo que pase por `_settlePendingBonuses`
  lo hereda solo.
- PWA: `public/js/stories.js` (`VIP.stories = {init, load, loadPublic, open, openById, claimBonus, close, …}`), botón
  `#navHistorias` (header), anillo `#lgStoriesRing` (ingreso), visor `#storyViewer`; CSS en `chat.css` y `login.css`.
  El SW reenvía `data.url` de la push (`vip-open`).

### 10.3 Centro de avisos y piloto automático (#211)

- **Audiencia de lotes:** `_resolveNotifBatchAudience` = wrapper (`appOnly`, `monthlyCap`, `dailyCap`, `rotGroup`) sobre
  `_resolveNotifBatchAudienceBase`. `NotifBatch.giftType 'none'` = sólo aviso. Preferencias: `User.notifPrefs`
  (`prefsFilter` en notificationService; `sendPushIfOffline` mira `data.kind`). Fatiga ⇒ `/api/activity/ping` la resetea.
- **Recorrido:** `retentionJourney.{classify,pickStep,render,batchBody}`; motor `_journeyScan`/`_journeyTick`; panel
  `/api/admin/notif-center` (GET/PUT/run). Config `notifCenter {monthlyCap, journey, refundReminder}`, `journeyTuning`, `journeyLast`.
- **Avisos del reembolso:** `_refundRemindPlan/_refundRemindRun/_refundReminderTick` (periodKey igual al del reclamo:
  `daily:YYYY-MM-DD`, `weekly:<lunes>`, `monthly:YYYY-MM`). Push `url:'/?open=refund'` ⇒ `app.js` abre Reembolso.
- **Revisión semanal:** `_weeklyMetrics` + `weeklyReview.decide` ⇒ `journeyTuning`; informe en `Config['weeklyReview']`;
  rutas `/api/admin/weekly-review` (+`/run`).
- **Piloto:** `getAutopilotConfig` (fijo: 19:00, 4 h, 3 tandas/30 min, tope 8 o el del Centro), `_autopilotMonthItems(Raw)`,
  `_autopilotProgramMonth`, `_autopilotClearFuture`, `_autopilotTick`; ruta `/api/admin/cronograma-autopilot`. Las campañas
  las ejecuta `_schedTick` como cualquier otra (`payload` → `_createNotifBatchFromBody`).
- Locks multi-instancia: `_cronClaim(name, ttl)` sobre `Config['cronlock_<name>']` (fail-open).

### 10.4 Píxeles de Meta por publicista (#214)

- `metaCapi.listPixels()` junta SSM (`META_PIXEL_ID`, `META_PIXEL_ID_2..9` + `META_PIXEL_PUBLISHER_n`, `META_CAPI_ACCESS_TOKEN_n`,
  `META_TEST_EVENT_CODE_n`, `META_PIXEL_CAPIONLY_n`) y `Config['metaPixels']` (panel, token cifrado con `_credEncrypt`).
  `sendEvent` resuelve el publicista del cliente (`resolveEventScope`: `lastTouchCampaign` → `acquisitionCampaign` →
  `giroxOwnerCampaign` → `Campaign.publisher`) y manda a `_capiDestinations(scopeInfo)`. Rutas admin `/api/admin/meta-pixels*`.
  Toda ruta nueva que dispare un evento de Meta tiene que pasar `externalId` (User.id) en `userInfo` para que llegue al píxel correcto.

### 10.5 Sorteos (#243 — réplica del #271 → #271d de BUFFALOGIROX, que a su vez replica PICA ROJA #915 → #981 / #1036 / #1037 / #1039 / #1138-i)

> **Numeración:** las marcas del bloque y los comentarios del código conservan el `#271` / `#271b` / `#271c` / `#271d` de BUFFALOGIROX
> (los tests cortan el bloque por `// ===== #271 SORTEOS`); en ESTA app la entrada del WORKLOG es la **#243**. El checklist para llevarlo a
> otra app está en `docs/ARCHITECTURE.md` §10.5 de BUFFALOGIROX.
>
> **Adaptaciones de esta app (no hay equipos):**
> - "Admin general" = rol `admin` (`_isGeneralAdminReq`, definido justo ANTES del bloque junto con `_sendUserSystemMessage`,
>   `_ourHolderNames` y `_isOurHolder`: allá ya existían; acá se agregaron afuera del bloque porque el test los simula).
> - Marca de las Bases = `SORTEO_BRAND` ('CARGAS 1GIROX'); la Comunidad es siempre `/go/comunidad`.
> - No existe `STAFF_SECTION_API`: la sección la ve todo rol del panel que pasa `adminMiddleware` (sólo lectura + "Explicación del
>   sorteo"); config, sorteos, pagos, recalcular y avisos son sólo del rol `admin`.
> - `_ourHolderNames` no lee `Config['ourHolders']` (acá no existe esa lista) ni el cache de titular de Finpro de allá: usa hgcash
>   (config + cuentas), la card `Config['cbu']` y las cuentas Finpro (`_fpHolderOf`). Sólo lo usan los sorteos.
> - **Bono WAGER (#226/#227):** el premio NO pasa `giftFlow` (no es un flujo de `bonusKind.GIFT_FLOWS`): un premio en plata nunca sale
>   como saldo promocional. Su rollover es el campo propio de la sección (`payout.rolloverX`, 0 = retirable) con `ignoreGlobalRollover`.
> - 1girox no devuelve `ambiguous` en esta app (no hay `_alertMoneyAmbiguous`): un resultado sin éxito ⇒ 502 "reintentá" con la MISMA
>   reference (idempotente), nunca reintento automático.

- **Interruptor:** `featureFlags.sorteos` (COMANDOS → 🧩 Funciones), apagado de fábrica. Apagado ⇒ `GET /api/sorteos` responde
  `{enabled:false, off:true}` (la PWA esconde el botón ☰ `#menuSorteosBtn` y las tarjetas `[data-srt-cards]`), TODAS las demás rutas
  404 `FEATURE_OFF` (`_sorteoGate`), `_sorteoTick` devuelve `{off:true}` (ni puntos, ni tickets, ni sorteos automáticos), `_sorteoNudgeTick`
  no hace nada, el ítem del panel (`data-feature="sorteos"`) y el botón del chat `#btnSorteoExplain` quedan ocultos; `/api/config/access`
  informa `features.sorteos`. Con la función prendida hay un 2° interruptor dentro de la sección (`Config['sorteos'].enabled`, APAGADO de
  fábrica): la app no ve nada hasta que el admin general carga premios/fechas y tilda "Sorteos visibles en la app".
- **Todo el server en UN bloque** de server.js entre `// ===== #271 SORTEOS` y `// ===== fin #271 SORTEOS =====` (antes del SPA fallback);
  `scripts/test-sorteos-server.js` lo corta por esas marcas y lo corre en un vm: no mover código fuera del bloque.
- **Reglas puras:** `src/services/sorteos.js` (defaults, `normalize`, `periodOf`, `computePoints`, tickets, `drawNumber`, Bases `terms(cfg,
  key, now, brand)`, `explainVars`, `drawKey`/`extraKey`/`prizeRef`). Modelos `SorteoEntry` (anotados; único userId+key), `SorteoScore`
  (puntaje por período; único key+periodKey+userId), `SorteoTicket` (números correlativos; único key+periodKey+n), `SorteoCounter`
  (contador atómico), `SorteoImage` (fotos de premios en la base, ≤600 KB).
- **Motor `_sorteoTick` (cada hora, 1ª a los 3 min):** lock `_sorteoLock('tick')` (Config `srtlock_*`, atómico; si la base falla NO corre —
  distinto de `_cronClaim`). Toma los que cargaron en el período (`SORTEO_REAL_DEP`), pide apostado/bono a 1girox
  (`getPlayersStatsBatch`, ≤100 por request, tramos ≤85 días), guarda el acumulado por día (`cum`), calcula puntos y emite la DIFERENCIA de
  tickets (nunca bajan). Batch caído ⇒ tira y no toca puntajes. Diag en `Config['sorteodiag']` (`runs['<key>']` y `runs['<key>:prev']`).
  **#271b:** el lock tiene DUEÑO (`_sorteoLock` devuelve un token; `_sorteoLockRenew` lo renueva por sorteo; `_sorteoUnlock` sólo suelta el
  propio). Lo que ya tiene cada cliente sale de CONTAR sus `SorteoTicket` (no del puntaje guardado) y cada ticket lleva `seq` (su número de
  orden del cliente) con índice único parcial `{key, periodKey, userId, seq}`: aunque se corte antes de guardar puntajes o dos instancias
  emitan a la vez, no se duplican tickets. El mensual procesa también el **mes que cerró** (`prevPeriod`): lo puntúa hasta su fin, publica su
  huella y lo revela (antes el mensual nunca cerraba). Anotados = `joinedAt ≤ fin del período` (anotarse tarde no entra al mes cerrado).
  "Recalcular" = sólo admin general y respeta `Config['sorteos'].enabled`. Índice de `SorteoScore` igual al orden del ranking
  (`points, wagered, firstDepositAt`); `GET /api/sorteos` cachea 60 s la parte común por período (`_sorteoPubCache`, se limpia en cada tick).
- **Sorteos verificables:** registro en `Config['sorteodraws']` escrito POR CAMPO (`value.<llave>`) con escrituras condicionales
  (`_sorteoDrawSaveIf`): huella una sola vez (`seedHash $exists:false`), revelado una sola vez (`revealedAt: null`; sólo quien lo escribe
  avisa al ganador). **#271b — LISTA CONGELADA y tiempos fijos (sin "adelantar"):** al publicar la huella se guarda en un doc aparte
  (`Config['srtfrz:<llave>:<hash16>']`, `$setOnInsert`) la lista de tickets que pueden ganar — de anotados hasta el corte (fin del período; en
  el quincenal, la hora de la huella), sin bloqueados / radar (`fraudFlags`) / staff / **multicuenta por banco** (`BankMovement.fromKey`
  compartido con otro `matchedUserId`, sin contar nuestros titulares; `_sorteoBadUsers`) — y en el acta `count`, `total`, `eligHash =
  listHash(lista)`, `frozenKey`. Ganador = `lista[drawIndex(seed, llave, count)]` (sha256 mod count: misma chance para cada ticket, sin
  "pasa al siguiente"). Tiempos en `sorteos.js`: `FREEZE_H=6` (huella del 1° premio 6 h después del cierre), `REVEAL_H=48` (semilla 48 h
  después de `publishAt` = `revealAt`), `MIN_GAP_H=12` (entre huella y semilla, en todos), `MID_REVEAL_HOUR=20` (quincenal: huella al empezar
  el día, semilla desde las 20 h ART). `commitBlock` / `revealBlock` lo validan para el motor Y para el panel (el `early` se ignora). El panel
  nunca recibe la semilla antes de revelar (`_sorteoNoSeed`). El 2° y 3° premio se congelan con la huella (`rankTop`, top 5 elegibles) y al
  revelar se guardan en `rank` (sin el ganador del 1°): la app y el panel leen eso, no recalculan. El panel opera sobre el mes anterior con
  `periodKey` (`period.prevKey`); el Gran Sorteo sólo sobre su período.
  **SORTEO EXTRA**: también huella → semilla (`POST …/draw-extra {periodKey, step:'commit'|'reveal'}`): la huella congela `[[userId,
  username]]` ordenada por id (`eligHash` = `listHash` de `idHash(userId)`, #271c), la semilla va ≥12 h después; una sola vez, sin repetir (ni
  con `redo`), y sin revelar no se paga. Mezcla: `extraShuffle(lista, semilla, llave)` = Fisher–Yates con sha256(semilla|llave|shuffle)
  encadenado (`EXTRA_METHOD`). **No** arranca de sha256(semilla): esa ES la huella pública y dejaría calcular los ganadores antes de revelar.
- **#271c — robustez del registro y del motor:**
  - `Config['sorteodraws']` se crea UNA vez (`_sorteoDrawsEnsure`, `$setOnInsert`) y después todo es `updateOne` SIN upsert: condición no
    cumplida = `matchedCount 0`. `_sorteoDrawCommit` devuelve SIEMPRE lo guardado (o tira). La lectura es estricta (`Config.findOne`): si la
    base falla, la pasada del motor se saltea (no re-puntúa un período ya publicado).
  - Lista congelada en PARTES de 20.000 (`<fk>:<i>`, `SORTEO_FROZEN_CHUNK`) + cabecera `<fk>` `{chunks, count}` escrita al final; nunca
    llega a los 16 MB. Es también la página de `GET /api/sorteos/:key/frozen`.
  - El acta guarda al publicar: `amount` (quincenal), `prize` (1° premio), `revealAt` (hora de revelado: `revealBlock` usa la del acta) y
    `excluded` (hasta 200 `{userId, username, why}`) + `excludedCount`. Revelar y pagar usan el monto del acta, no la config.
  - 2° y 3° (`_sorteoRankTop`): primero los anotados hasta el corte, después el ranking entre ellos (`userId $in`), de a 50, hasta 5 sin excluir.
  - ACTIVACIÓN: `Config['sorteoactivated'].<sorteo>` = primera pasada del motor con todo prendido y sin PRÓXIMAMENTE. Un período que terminó
    antes nunca se puntúa ni se sortea (motor y panel: `_sorteoPeriodFor`, que además rechaza meses antes de `startMonth`). Con
    `comingSoon` el motor no emite tickets ni publica nada; el panel tampoco publica huellas.
  - Lock del motor: al terminar queda "descansando" (`value.done`, `_sorteoLockRest`) hasta 50 min después del arranque: con N instancias
    hay UNA pasada por hora. "Recalcular" (`_sorteoTick({manual:true})`) puede tomarlo igual. Los locks de pago y revelado se BORRAN al
    terminar (`_sorteoLockDrop`).
  - Pago: si la Transaction del premio no se puede crear, 502 "reintentá" y NO se marca `paid` (la reference fija hace seguro el reintento);
    "ya pagado" sin Transaction la crea (`_sorteoPrizeTx`).
  - `publishHour` validado 0–23 (`pubHour`; 0 es medianoche) en `normalize` y en el PUT (400).
  - Índice `BankMovement {matchedUserId, matchStatus}` para la multicuenta por banco.
- **Premios en plata** (SORTEO EXTRA y quincenales): SOLO desde el panel, admin general, `POST /api/admin/sorteos/:key/pay`
  `{kind:'extra'|'mid', periodKey, date?, userId}` → `girox.creditGift(username, monto, { rolloverX: cfg.payout.rolloverX, reference:
  prizeRef(...), description:'REGALO — Premio del …', ignoreGlobalRollover:true })` (#271d: flujo propio "Premios de sorteos", el rollover
  GLOBAL NO lo pisa; 0 = retirable; el control es el campo del panel de Sorteos, sin `giftFlow`). **#271d — pago en pasos:** creditGift → `credited.<userId>` (`{at, amount, creditedAs, rolloverApplied, mergedOld, txId}`,
  condicional) ANTES de la Transaction → Transaction con id FIJO `srt-<ref>` (E11000 = ya existe) → `paid.<userId>`. Un reintento con
  `credited` NO vuelve a llamar a creditGift (con rollover > 0 iría por otra rama — unificar / depósito / bono0 — con otro payload para la
  misma reference). Toda falla después de acreditar ⇒ 502 "reintentá" + `payErr`. El aviso `/sys_sorteo_paid` sale cuando ESTA llamada
  escribió `paid` (aunque 1girox diga duplicate) con `{rollover}` = `_rolloverNoteText(rolloverApplied)` (si el texto de COMANDOS no la
  tiene, se agrega al final). Las Bases dicen el rollover real (`prizeRolloverText`). Lock `pay-<ref>` de 6 min; marca
  `value.<llave>.paid.<userId>` CONDICIONAL (#271b: sólo si `winner.userId` / `winners.userId` sigue siendo ese cliente y no estaba pagado;
  si no, `alreadyPaid` o 409); falla ⇒ `payErr.<userId>` + 502 "reintentá" (misma reference ⇒ 1girox responde `duplicate`, nunca dos
  pagos). Transaction `type:'bonus'`, `metadata.source:'sorteo_prize'`, `metadata.sorteoRef` (no se duplica) + `_giftMeta`. Aviso al cliente
  `/sys_sorteo_paid`. Los premios en especie (1°, 2°, 3°) se entregan a mano (nota interna en el chat del ganador).
- **Rutas:** app `GET /api/sorteos` (con `extraDraw`: huella, cantidad y huella de la lista del EXTRA desde que se publica),
  `GET /api/sorteos/:key/frozen?kind=main|mid|extra&periodKey&date&page` (#271c, "ver lista": números de ticket; en el EXTRA `idHash` + nombre
  tapado, nunca userId ni usuario; caché 10 min por página; la PWA recalcula la huella con `crypto.subtle`), `POST /api/sorteos/:key/join` (400 con el período cerrado; requisitos: app, notificaciones, celular VERIFICADO (`phoneVerified`), una carga, cuenta con 7 días,
  y opcional "Comunidad" = la clave `telegram` de los requisitos, link `/go/comunidad`), `GET /api/sorteos/img/:id`.
  Panel (`adminMiddleware`; editar/sortear/acreditar/aviso = admin general): `GET|PUT /api/admin/sorteos`, `POST …/prize-image`, `…/recalc`,
  `GET …/:key/tickets`, `POST …/:key/draw/:step` (commit|reveal), `…/:key/draw-extra`, `…/:key/pay`, `…/explain`, `GET …/stats`,
  `POST …/nudge/run`, `POST …/:key/reactivate` (#271d). `…/draw-extra` acepta `step:'discard'` (#271d): borra
  una huella del EXTRA publicada con un `method` distinto de `EXTRA_METHOD`, sólo sin revelar ni acreditar; revelar una así da 409
  `OLD_METHOD`. "ver lista" (`/frozen`) pide además `Config['sorteos'].enabled` y el sorteo prendido; página fuera de rango ⇒ 404; se
  cachean sólo las páginas (por `frozenKey`, inmutables) y el acta se lee en vivo. `idHash(userId, llave|semilla)`: con sal secreta
  hasta revelar.
- **Aviso semanal** (`_sorteoNudgeTick`, cada 10 min): lunes ART, 12 h y 19 h (`/sys_sorteo_nudge`) a quien cargó en 30 días y no se
  anotó al mensual; 10 h historia SÓLO si `featureFlags.stories`. **#271b:** sale como LOTE sin regalo por `_createNotifBatchFromBody`
  (`giftType:'none'`, `dailyCap:1`, `monthlyCap` del Centro de avisos, `link:'/?open=sorteos'`): pasa por los topes, `notifPrefs` y fatiga.
  El lock se toma ANTES de leer `Config['sorteonudgelast']` (estado por día/franja).
- **#271d — activación y motor:** `Config['sorteoactivated']` = `{ <sorteo>: ISO, by: { <sorteo>: motivo }, lastOk: { <sorteo>: ISO } }`.
  "⏮ Reiniciar activación" (admin general) la pone en "ahora". El motor la reinicia solo si `lastOk` es anterior al inicio de un período
  que ya cerró (no corrió un período entero). Una pasada que no hizo nada (interruptor de adentro apagado, error general) suelta el lock;
  sólo una pasada completa lo deja descansando. Prender "Sorteos visibles" en el PUT dispara una pasada (`_sorteoKick`, sin esperar).
  `_sorteoDrawSaveIf` recrea `Config['sorteodraws']` y reintenta una vez si el doc no existe.
- **Config:** `PUT /api/admin/sorteos` y `…/prize-image` leen la config con `_sorteosCfgStrict()` (si la base falla ⇒ 503, nunca mezclan
  sobre los defaults). No se cambian inicio/fin del Gran Sorteo con tickets emitidos en el período actual (400).
- **Reglas que NO cambian (decisión del owner):** el SORTEO EXTRA exige N cargas en el período (`extra.minDeposits`, 10 por defecto); se
  documenta, no se toca.
  Tilde `nudge.enabled` y "Mandar ahora" en la sección.
- **Soporte:** botón "🏆 Explicación del sorteo" en el header del chat → `POST /api/admin/sorteos/explain` → `_sendUserSystemMessage` con
  `metadata.action:'sorteos'` (texto `/sys_sorteo_explain` con las vars de `explainVars`); `chat.js` pinta el botón que abre el sorteo
  (`GET /api/messages/:userId` ahora proyecta `metadata`). El botón `.srt-chat-btn` de la PWA sólo se ve con `html.srt-on` (lo pone
  `js/sorteos.js` cuando hay sorteos visibles). Comandos nuevos: `/sys_sorteo_explain`, `/sys_sorteo_winner`, `/sys_sorteo_paid`,
  `/sys_sorteo_nudge`.
- **PWA:** `public/js/sorteos.js` (`VIP.sorteos = {init, load, open, close, join, step, terms, termsClose}`; arma su propia ventana
  `#srtModal`), `public/css/sorteos.css`. Entradas: ☰ `#menuSorteosBtn`, tarjetas `#srtHomeCards` en `#homePanel`, push `/?open=sorteos`
  (también `vip-open` del SW), historia `app:sorteos`, botón del chat. `VIP.ui.showChatScreen` llama `VIP.sorteos.init()`.
- **Panel:** sección `#sorteosSection` (`loadSorteos` y compañía al final de admin.js): config, fotos, Participando / Anotados / Tickets /
  Sorteo (actas + 💸 del quincenal) / SORTEO EXTRA (💸 Acreditar por ganador) / 📈 ¿Sirve?.
- Tests: `scripts/test-sorteos-rules.js`, `test-sorteos-server.js`, `test-sorteos-front.js`.
- **Sin replicar de PICA ROJA (no existe acá ni en BUFFALOGIROX):** publicaciones en el canal de Telegram, ranking del bot, historia con foto automática y
  audiencia, tilde en el Centro de avisos, puntos por misiones (`MissionClaim`), estadística en INICIO con PIN, píldora del casino / mini
  hoja / panel en línea, migraciones (#981).

### 10.6 CBU por DNI (WORKLOG #244 — réplica del #242 de AUTOREEMBOLSOSjygactivo; en el código figura como `#242`) — APAGADO de fábrica

A los clientes cuyo DNI cae en un rango se les muestra un **CBU especial** (cuenta sin carga automática); al resto, el de siempre.

- **Llaves:** `featureFlags.dniCbu` (🏛️ Bancos — Configuración → 🔌 Funciones de banco, #245; `featureFlags.BANK_KEYS`, COMANDOS ya no
  la lista) + `Config['dniCbu']` (`enabled, desde, hasta, cbu, alias, titular, banco, ownDocs`; tarjeta "🪪 CBU por DNI" en 🏛️ Bancos —
  Configuración, debajo del CBU que ve el cliente, solo admin general). `dniCbu.normalizeConfig` solo da `active:true` con todo completo y válido.
  `_dniCbuActive()` devuelve la config activa o `null`. Sin las dos: no se escribe ningún campo nuevo, no se consulta al usuario en el
  camino del CBU y el pedido a la IA de comprobantes es byte a byte el de antes (verificado contra `main` con el server real).
- **Archivos:** `src/services/dniCbu.js` (reglas puras, copia exacta del origen), bloque `// ===== #242 CBU POR DNI` … `// ===== fin #242 CBU POR DNI =====`
  de `server.js` (después de las rutas de `registration-mode`), bloque `// ====== #242 CBU por DNI` de `admin.js`.
- **Decisión:** `_cbuForUser(userId)` → `{ cbu, special, why }`. Sin función activa devuelve `getConfig('cbu')` sin leer al usuario. Con
  función: `dniCbu.decide(user, cfg)` — `cbuMode:'special'` ⇒ especial; `'normal'` ⇒ el de todos; si no, DNI con fuente conocida dentro de
  `[desde, hasta]` (comparación numérica) ⇒ especial. Solo `role:'user'`. Cualquier error ⇒ el de todos.
- **Salidas que pasan por la función (todas las que este repo tiene hacia el cliente):** `GET /api/config/cbu`, `POST /api/cbu/request`,
  `POST /api/messages/welcome` (`{cbu}`), `POST /api/admin/send-cbu` (botón CBU del panel). Los 7 lectores de `Config['cbu']` que quedan
  fuera del bloque son del panel / bancos / arranque (no le hablan al cliente). La landing (`/api/landing/info`) y los publicistas no
  muestran CBU. Este repo NO tiene IA de auditoría del chat (`_systemFactsForAi` del origen): ese enganche no existe acá.
- **Modelo `User` (16 campos, todos `select:false`, sin default):** `dni, dniSource ('manual'|'bank'|'comprobante'), dniAt, dniRef (mov:<id> / comp:<id> /
  admin:<user>)`, `dniPrev*` (el anterior al reemplazo), `dniOther*` + `dniOtherCount` (documento distinto que NO pisó; el contador es
  de ESE documento), `dniSharedSeen`, `cbuMode, cbuModeBy, cbuModeAt`. Quien los necesite los pide con `+campo`. Índices parciales
  `dni_exists_1` / `cbuMode_exists_1` (`$exists:true`). `BankMovement.fromCUITSource` (sin default). `Comprobante.bankMatchStatus` suma `'special_cbu'`.
- **Lo NUESTRO (`_dniCbuOwn`)**: documentos (`ownDocs` + CUIT de cuentas Finpro + `_dniCbuOwnAuto`: `toCUIT` de entrantes y `fromCUIT` de
  salientes de los últimos 120 días, memoria 15 min, `maxTimeMS`; `autoOk` = se pudo leer al menos una vez), nombres de titulares
  (config, hgcash, Finpro, los que informa el banco) y CBU/alias (el de todos, cuentas con API, la especial).
- **Aprender el DNI** (todo termina en `_dniCbuApply`: plan de `dniCbu.planApply` + escritura condicional + chequeo cruzado `SHARED_MAX`):
  - **Banco** — `_dniCbuLearnFromMovement(movementId, userId)`, un solo enganche: `hgcashAutoCarga` cuando NO es `assign` (sirve a
    hgcash y a Finpro, webhook o verificación por comprobante). Reglas en `dniCbu.docFromMovement`: entrante, `auto_charged` +
    `chargeSource:'auto'`, vinculado a ese usuario. hgcash: `fromCUIT`. Finpro: clave de `FP_ORIGIN_KEYS` en `raw` (anidada; se saltean
    objetos cuyo nombre indica destino / cuenta; dos valores distintos ⇒ nada), o `fromCUIT` con `fromCUITSource === 'coelsa:<ese documento>'`,
    o consulta a Coelsa (`needLookup`).
  - **Comprobante** — `_dniCbuLearnFromComprobante`, reglas en `dniCbu.docFromComprobante(r, own)`: lista de documentos propios leída
    (`autoOk`; si no, `skip:'own_unknown'`), destino nuestro leído (`accountIn`: sufijo de ≥ 6 dígitos o alias), origen no nuestro,
    nombre del ordenante presente y `nameLike` falso contra los nuestros y contra el destinatario, documento válido, distinto del
    destinatario y no nuestro.
  - Descartes comunes: empresa, verificador malo, igual a `toCUIT` / documento del destinatario, documento nuestro.
- **IA de comprobantes (distinto del origen):** acá el pedido es UN texto (`PROMPT`), sin `system` ni esquema de salida. Con
  `opts.payerDoc === true` se manda `PROMPT_DOCS`: UN pedido coherente armado desde `PROMPT` por anclas (`_buildDocsText`) — las
  viñetas de `documento_origen` / `documento_destino` ANTES de "Respondé ÚNICAMENTE…" y UNA lista final de claves con todas. Ancla
  faltante o repetida ⇒ `PROMPT_DOCS = null`: pedido de siempre, sin documentos, un aviso en el log (no tira al cargar). Solo con
  documentos pedidos y si `parseJsonLoose` (intacto) dio null, `_firstJsonObject` rescata el primer objeto balanceado con
  `es_comprobante`; los documentos salen solo de ESE objeto. Se devuelven aparte (`payerDocs`, solo texto o número entero) y, con
  documentos pedidos, `rawText` se arma SOLO con las 11 claves de siempre (`_RAW_KEYS`) — nunca el texto crudo —, o queda `null` si
  la respuesta es una lista, viene envuelta, trae objetos anidados o no se pudo leer. Sin `payerDoc` todo es idéntico a antes.
  **Regla:** pedir documentos nunca puede dejar en error un comprobante que apagado se leía.
- **Comprobantes — orden en `analyzeComprobanteFromMessage`:** `_dniCbuComprobanteDest` (solo configuración) → `Comprobante.create`
  (con `special_cbu` si va a la especial) → avisos de siempre (repetido / multicuenta por titular) → `_dniCbuAfterComprobante(...)` SIN
  await (notas + DNI) → matcheo del banco (salvo especial). Un comprobante `special_cbu` queda fuera del matcheo en los dos sentidos
  (el matcheo desde el banco solo toma `none` / `pending`).
- **Finpro — marca:** `_finproIngestIncoming` guarda `fromCUITSource` si el aviso trae `fromCuitSource:'coelsa'` (solo lo pone el webhook
  tras `lookupPayerCached`, con la llave prendida). Un aviso posterior que cambia `fromCUIT` pone su marca o la quita en la misma escritura.
- **Rutas (`/api/admin/dni-cbu/*`, 404 `FEATURE_OFF` con la llave apagada):** `GET|POST config` (admin), `GET user/:userId` (admin, depositor,
  withdrawer), `POST user/:userId/mode` (admin, depositor), `POST user/:userId/dni` (admin), `POST backfill` (admin). Lista de PERMITIDOS:
  `comunidad`, publicistas y clientes ⇒ 403. `GET /api/admin/users` suma `cbuSpecial` (`_dniCbuDecorateUsers`) solo a esos roles.
- **Notas internas del chat:** las reciben todos los roles del panel (incluida `comunidad`) ⇒ no llevan el DNI, ni enmascarado.
- **Panel:** cartel `#chatDniCbuBanner` (tras `chatFraudBanner`; `renderDniCbuBanner` desde `loadUserInfo`), distintivo en Usuarios
  (`dniCbuBadgeHtml`, después de la medalla VIP), tarjeta `dniCbuHeader` / `dniCbuForm` en 🏛️ Bancos — Configuración
  (#245; `loadDniCbuCard` desde `loadBankFeatures`, que llama `loadBanksConfigSection`). El bloque 🔌 `bankFeaturesForm` (solo admin
  general) usa la misma ruta `/api/admin/features` (el GET trae `bankKeys`) y al guardar manda SOLO las llaves que cambiaron respecto de
  lo dibujado y redibuja con la respuesta del POST (sin releer: otra instancia puede tener la memoria de 30 s vieja). Botones por `data-dc-*`, nada del cliente dentro de un `onclick`. La PWA no cambia.
- **Varias cuentas especiales con tope y rotación (WORKLOG #246 = réplica del #244 de AUTOREEMBOLSOSjygactivo; en el código figura
  como `#244`):** `Config['dniCbu'].accounts[]` (hasta 3, clave fija por fila `s1`–`s3`, `limitDay` / `limitMonth` en pesos o null,
  `paused`) + `onAllFull` (`normal` = todas llenas ⇒ el CBU de todos, `why:'full'`; `restart` = otra vuelta: tope DIARIO × vuelta, el
  MENSUAL es duro). Lo guardado con la forma vieja de una cuenta ⇒ `s1` sin topes; el valor nuevo repite arriba (`cbu`, `alias`, …) la
  1ª cuenta SIN pausar. `dniCbu.pickAccount(cfg, usage)` elige SIN estado la primera sin pausar que no llegó al tope; `_cbuForUser` la
  muestra y la anota (sin await, condicional) en `User.cbuShownKey` / `cbuShownCbu` / `cbuShownAt` (select:false). Lo cargado:
  `_dniCbuDepositAcct(user, _bankOrigin, movementId)` en `POST /api/admin/deposit` (antes del `Transaction.create`; nunca tira ni frena)
  marca `metadata.dniCbuAcct` + `dniCbuCbu` según el comprobante especial de las últimas 24 h (`Comprobante.dniCbuAcct` / `dniCbuCbu`,
  los pone `analyzeComprobanteFromMessage`) o la cuenta mostrada, SIEMPRE por CBU (las filas se pueden reordenar); no marca las elegidas
  de la bandeja (`_bankClaimed`) ni origen `hgcash` (`dniCbu.NOT_SPECIAL_ORIGINS`; `sin_movimiento` y sin origen SÍ cuentan). Después del
  create, `_dniCbuUsageTouch()`. `_dniCbuUsage` agrega hoy / mes ARGENTINO (`dniCbu.artBounds`) las marcadas sin `metadata.movementId`
  (índice parcial `dniCbuAcct_ts` en Transaction); `usageForCfg` las asigna a cada cuenta por su CBU (cambiar el CBU de una fila arranca
  de cero). Memoria 20 s por instancia (con generación), una lectura a la vez, 5 s sin reintentar tras un fallo (usa lo último leído
  ≤ 5 min); sin lectura ⇒ la primera cuenta sin pausar. Tarjeta: 3 filas con "Hoy / Mes / 🟢 EN USO (vuelta N)", selector "Cuando TODAS
  llegan al tope" y avisos; el cartel del chat dice qué cuenta se le mostró. Todas las cuentas especiales (pausadas incluidas) son CBU /
  titular NUESTROS (`_dniCbuOwn`) y un comprobante a cualquiera nace `special_cbu`. Sin PEPEPAY ni IA de auditoría acá: esos dos
  enganches del origen no existen. Despliegue por tandas: no tocar la tarjeta 🪪 mientras convivan instancias viejas.

**Trampas:**
- Todo lugar NUEVO que muestre o valide el CBU frente al cliente pasa por `_cbuForUser`; no leer `Config['cbu']` directo.
- No guardar nunca un CUIT/CUIL en `User.dni`, ni sacar el DNI de texto libre: siempre `dniFromIdDoc` sobre un campo de ORIGEN.
- No ampliar `LINK_SOURCES` / `LINK_STATES` (vínculos a mano) ni aflojar "destino nuestro leído" del comprobante sin que el owner lo
  pida: son las defensas contra anotar el documento de un tercero o el NUESTRO (incidente de la auditoría del origen: comprobante de un pago nuestro).
- Un documento de Finpro sin marca o sin clave inequívoca no se usa; no volver a deducir "vino de Coelsa" por descarte.
- No poner `await` a `_dniCbuAfterComprobante` / `_dniCbuLearnFromMovement` en los flujos de carga.
- No sumar el CBU especial a `Config['cbu']`, la rotación ni las cuentas de un banco: dejaría de ser "sin carga automática".
- (#246) Un flujo NUEVO de carga manual que pueda recibir plata de una cuenta especial tiene que marcar la Transaction con
  `_dniCbuDepositAcct` (+ `_dniCbuUsageTouch()` después del create); si no, esa plata no cuenta para el tope y la rotación se queda
  corta. La marca solo cuenta SIN `metadata.movementId`. La clave de cuenta es la fila del panel: no reordenar las filas en el código.
- `special_cbu` es un valor nuevo de `Comprobante.bankMatchStatus`: quien liste comprobantes "sin matchear" tiene que saber que existe.
- El DNI no va en claro a logs, notas, webhooks, exports ni respuestas a la app. Nunca escribir `dni: null` (usar `$unset`).
- Si se cambia `PROMPT` de la IA de comprobantes: `PROMPT_DOCS` se arma por dos anclas (`\n\nRespondé ÚNICAMENTE con un objeto JSON
  válido` y el cierre ` "banco": string|null, "fecha": string|null}`); si se tocan, actualizar `_DOCS_ANCHOR_*` o se deja de pedir
  documentos (aviso en el log). Una clave nueva de la lectura se suma también a `_RAW_KEYS` (si no, no se guarda en `rawText`
  con la función prendida).
- **Sin la lista automática no se aprende (#242c / #242d):** `_dniCbuOwn` devuelve `autoOk` (= `_dniCbuOwnAuto` pudo leer el banco
  al menos una vez en esta instancia; lista vacía también vale) y `autoFailSince`. Con `autoOk:false` ni
  `_dniCbuLearnFromComprobante` ni `_dniCbuLearnFromMovement` aprenden (`skip:'own_unknown'`), la recorrida contesta 503
  `OWN_UNKNOWN` antes de buscar la tanda y sin avanzar, y la tarjeta lo avisa. Un fallo se reintenta al minuto y conserva lo leído
  antes; `failSince` guarda el primer fallo de la racha y pasada 1 hora (`DNI_CBU_OWN_STALE_MS`) la tarjeta avisa que se sigue
  usando la última lista (`autoOk` no cambia). La lectura en curso es UNA por instancia (`_dniCbuOwnAutoBusy`); depende de
  `maxTimeMS: 8000` de la agregación y de `socketTimeoutMS: 45000` de `config/database.js` para no quedar colgada.
  **Recuperación:** lo salteado del BANCO vuelve con la recorrida (camina `BankMovement`); lo salteado de un COMPROBANTE no lo
  recupera nadie (ese cliente sigue con el CBU de todos; DNI a mano si hace falta).
  **Límite conocido:** `autoOk` / `failSince` y sus avisos son de la instancia que atiende la tarjeta, no de todas.
- Toda fuente NUEVA de DNI automático mira `own.autoOk` antes de aprender (y devuelve `skip:'own_unknown'`); no dar por leída una lectura fallida.
- Límite: un documento escrito por la IA DENTRO del texto de una clave de siempre (`banco`, `titular_origen`…) queda en `rawText`,
  igual que con la función apagada (no se filtra).
- Límite: el DNI "por el banco" es el de quien pagó (ver WORKLOG #244, límites conocidos).
- Test: `node scripts/test-dni-cbu.js` (390, con control de mutación).

### Candado anti pago doble entre cuentas / bancos (#232, réplica #219 de AUTOREEMBOLSOSjygactivo)
La idempotencia de cada banco solo vale DENTRO de una cuenta (hgcash: `externalID`; Finpro: `process_id`). Todo camino que mande un retiro
llama, antes de reclamar el `PendingPayout`, a **`_payoutResendGuard(payout, banco, cuenta, cbuDestino, confirmado)`** (devuelve `null` o
`{ http, body }` para responder tal cual): (1) salida del banco ya registrada con el id del retiro → `alreadySent`, nunca se paga otra vez;
(1b, #233) desde que se pidió el retiro salió por FUERA de la app el mismo monto al mismo CBU → `needsConfirm` antes del primer envío;
(2) desde el envío anterior salió el mismo monto al mismo CBU/CVU sin ligar a otro retiro → `needsConfirm`; (3) reintento por otra cuenta u
otro banco → `wait` durante `PAYOUT_RESEND_COOLDOWN_MS` (2 min) y después `needsConfirm` si el envío anterior no quedó `rejected`.
Justo antes del POST al banco: **`_payoutNoteSend(id, banco, cuenta, quién)`**; con la respuesta: **`_payoutNoteResult(id, 'accepted' |
'rejected' | 'unknown', detalle)`** (`PendingPayout.lastSendAt/Bank/Account/Result` + `sendLog`, últimos 20). En hgcash la cuenta que paga
se fija al empezar el pedido (`_hgAcctPay` / `_hgTokPay`) y el token viaja explícito (`createCashOut({ token })`, `lookupAlias(alias, token)`,
`resolveHgcashAccountId({ acct })`): nunca el global. Si un token ve varias cuentas se elige la del CBU (o id) de ESE perfil.
El panel muestra `wait` / `alreadySent` con un cartel fijo y `needsConfirm` con la confirmación de siempre (`confirmOtherBank`); el cartel
de confirmación del pago dice **SALE POR: <banco · cuenta>** (`window._payoutBankInfo`).
Test: `node scripts/test-payout-guard.js` (recorta el bloque entre `const PAYOUT_RESEND_COOLDOWN_MS` y `async function _payPayoutViaFinpro`:
si se renombran, actualizar el test).

### De qué cuenta sale cada retiro (#240, réplica #223 de AUTOREEMBOLSOSjygactivo)
`_payoutPickSource(body, monto)` → `{ provider, key }` (key `null` = la cuenta en uso de ese banco) | `{ error }`. Prioridad:
`body.source` (cuenta elegida para ESE retiro, botón "🏦 Elegir cuenta", id `hgcash:<key>` / `finpro:<key>`) > `body.provider` (#230) >
`Config['payoutSource'] = { mode, fixed }` (`getPayoutSource`): `active` (default) · `fixed` · `richest` (mayor saldo entre `_paySlots()`,
las cuentas de los dos bancos que pueden pagar; saldos por `_paySlotInfo`, caché 20 s). La ruta `/pay` lo deja en `req._paySrc` y los
dos caminos pagan con esa cuenta (hgcash: `_hgKeyPay` / `_hgAcctPay`; Finpro: `_srcKey` en `_payPayoutViaFinpro`); si la cuenta elegida
ya no existe responde 400, nunca cae sola a otra. El candado #232 recibe la cuenta real y el pago guarda `hgAccountKey` / `fpAccountKey`.
En hgcash, la cuenta REAL que debita un perfil la decide `_hgPickApiAccount` (fijada a mano `payAccountId` > única > CBU > titular >
id guardado > adivinar `how:'guess'`, que no se guarda): un token puede ver varias cuentas. `_hgLastApiPick` recuerda lo último resuelto
(lo usa `_hgDebitNote` para la nota interna). Endpoints: `GET/POST /api/admin/payout-sources`,
`POST /api/admin/hgcash/accounts/:key/pay-account`; el listado de pagos suma `payFrom` / `paySources` / `payFromReady`.
**Candado por cuenta REAL (#240c, réplica #223c):** el envío guarda `PendingPayout.lastSendAccountId` (id de la cuenta del banco;
`_payoutNoteSend(…, realAccountId)`) y `_payoutResendGuard(…, realAccountId)` trata como "otra ruta" al mismo perfil con otra cuenta
real (Finpro pasa `null`). `resolveHgcashAccountId({ acct })` (pago) no usa el respaldo "último movimiento" (las bajadas sí).
`_payoutPickSource(body, monto, prev)`: `richest` en un reintento no rechazado vuelve por la misma cuenta (`why:'retry-same'`); una
cuenta hgcash sin secreto propio no se elige sola si otro perfil tiene secreto (`_paySlotNoWebhook`, el payload la marca `noWebhook`).
Titulares: `_hgNameKey` (compacto, igualdad) y `_hgNameContains` (palabras enteras, nunca la etiqueta); `_normName` es OTRA cosa
(identidad bancaria / anti-multicuenta). Alta de perfil con token que ve varias: `_hgIdForNewToken` (CBU / titular, o `null`).
La respuesta de `/pay` trae `paidFrom`.
**Trampas:** la rotación automática y "USAR ESTA" no cambian de dónde salen los retiros si el modo es `fixed` / `richest`; las bajadas
siguen por la cuenta en uso; un flujo nuevo que pague dentro de `/pay` no debe leer `_hgActiveKey` / `_fpActiveAccount()` directo (usar
`req._paySrc`). Test: `node scripts/test-payout-source.js` (recorta el bloque `const _hgLastApiPick` … `_payoutSourcesPayload` de server.js).

### Pagos por fuera de la app y comprobante Finpro (#233, réplica #220)
- **Saliente externo:** un `BankMovement` `Outbound` con `outKind:'unknown'` es una transferencia que la app no originó (alguien la cargó
  en el panel del banco). `_alertUnknownOutbound(movementId)` se dispara al registrarlo (webhook hgcash y `_finproIngestLedger`): espera
  20/60/120 s por si se vincula a un pago nuestro (`hgTxId`/`hgTransactionId`, `fpCoelsaId`, `BankSweep`), reclama `raw._extAlertAt` (una
  alerta por movimiento) y avisa por Telegram; si hay un `PendingPayout` de 48 h con mismo monto (±1) y CBU, nota adminOnly en el chat
  (POSIBLE PAGO DOBLE si está `paying`/`paid`; PAGADO POR FUERA si `pending_review`/`failed`). Log: `[bank-out-externo]`.
  ⚠️ Trampa: todo saliente NUEVO que origine la app tiene que quedar vinculado (externalID / payoutId / sweepId) o dispara esta alerta.
  La app AVISA, no impide: frenar un pago hecho en el panel del banco depende de quién tiene acceso para transferir ahí.
- **Comprobante Finpro:** `maybeSendFinproReceipt(payout, coelsaId)` en la rama DONE de `handlePayoutStatusWebhook` (hgcash sigue con
  `maybeSendPayoutReceipt`, PDF + foto). Texto por `renderSystemCommand('/sys_payout_receipt_finpro')` (vacío = no se envía), idempotente
  por `receiptSentAt`.

### Retiro "VERIFICANDO" y cartel del chat (#234, réplica #221)
- **Estados que ve el operador** (cartel `loadPayoutBanner`, `GET /api/admin/payouts?status=chat`): `pending_review` → RETIRO PENDIENTE;
  `failed` con `verifyLeftSec>0` → 🛑 VERIFICANDO (sin botones, cuenta regresiva); `paying` → ⏳ EN PROCESO (solo "Consultar estado");
  `failed` → PAGO FALLADO (botones de siempre). `status=chat` solo trae `paying`/`failed` con `lastSendAt` de las últimas 24 h. El listado
  agrega `verifyLeftSec` y `sendLabel` (y no manda `sendLog`).
- **Ventana de verificación (solo hgcash; Finpro ya consulta su lote y queda `paying`):** `PendingPayout.verifyUntil` + `hgSendUnknown`;
  `PAYOUT_VERIFY_MS` (3 min), `_payoutVerifyLeft/_payoutVerifyBlock` (junto al candado #232). La abre la rama de fallo de `/pay` cuando hgcash
  no responde claro (red / 5xx / 408 / 429 → 409 `{verifying, wait}`; un 4xx claro sigue siendo 400 "El banco RECHAZÓ el pago"); la cierran
  `handlePayoutStatusWebhook` (`_wasUnknown`: el banco lo tiene → `paying`/pagado; ERROR → liberado) y el webhook de movimientos (salida
  `outKind:'payout'` done → DONE). Mientras dura: `/pay` (los dos bancos), `/pay-other-bank`, `/cancel` y `/dismiss` devuelven 409.
  ⚠️ Trampa: toda ruta nueva que cambie el estado de un `PendingPayout` desde `failed` tiene que llamar a `_payoutVerifyBlock` antes.
  Límite: hgcash no tiene (que sepamos) consulta por nuestro id sin el id del pedido; en la ventana solo se ESPERA su aviso.
- **Evento de socket `payout_update`** `{ userId, id, status }` a la sala de admins: refresca el cartel (además se refresca cada 15 s).

### Código COELSA del comprobante (#232)
La IA devuelve `codigo_coelsa` además de `numero_operacion` (`comprobanteAiService`, `normCoelsa`: 22 alfanuméricos con letras y números) →
`Comprobante.coelsaCode`. Lo usan `_comprobanteMatchesMovement` (regla 1b: == `BankMovement.coelsaCode`) y `_finproVerifyInputFor` (consulta
por código; si no confirma, se prueba por monto + fecha y solo se adopta si confirma una única transferencia). Una verificación por MONTO que
no alcanza para decidir NO pone el comprobante en `needs_review`: sigue matcheable para el aviso del banco que llega después.
⚠️ En ESTE repo `comprobanteAiService` es la versión simple (prompt con JSON libre, sin salida estructurada): `codigo_coelsa` se pide en el
`PROMPT` y se valida con `normCoelsa`; en AUTOREEMBOLSOSjygactivo va además en el `OUTPUT_SCHEMA`.

### Rotación: cuenta fuera de la rotación (#232)
`bankRotation.limits[id].skip === true` (tilde "entra en la rotación" destildado) → nunca es destino de `_bankRotate` y, si está en uso,
`_bankRotationTick` no hace nada con ella. Sigue recibiendo cargas.

### Cuenta en uso: cambio manual y registro (#231)
Cualquier rol del panel menos `comunidad` cambia la cuenta que ve el cliente con el botón fijo "🏦" (`bankQuickChip`, `admin.js`) →
`POST /api/admin/bank-in-use` (`_bankCanSwitch`). Todo cambio MANUAL (ese botón, la barra, o "USAR ESTA" en las cards de hgcash/Finpro)
queda en `Config['bankSwitchLog']` vía `_bankSwitchLog` (quién, rol, hora, de cuál a cuál); se lee con `GET /api/admin/bank-in-use/log`.
Un camino nuevo que cambie la cuenta en uso a mano tiene que llamar a `_bankSwitchLog`.

### 10.7 Registro compartido entre apps (#251 — réplica del #251 de AUTOREEMBOLSOSjygactivo) — APAGADO de fábrica

**👥 Lista de repetidos (solo lectura):** `sharedLedger.event()` copia a `repeats` (TTL 180 días) los avisos de `REPEAT_KINDS`; `repeats()` los junta con
`events` y `groupRepeats` une cuentas por comprobante. Ruta `GET /api/admin/shared-ledger/repeats`. No bloquea ni marca a nadie.

`src/services/sharedLedger.js` (copia byte a byte del origen: es el PROTOCOLO común entre apps; ninguna función tira, contesta `{unavailable}`) +
bloque `// ===== #251 REGISTRO COMPARTIDO` … `fin` de `server.js` (antes de la bandeja del banco). Segunda conexión de mongoose, perezosa,
`BANK_SHARED_URI` (se lee después de cargar los secrets; nunca en un log ni en el panel).

- **Llaves:** `featureFlags.sharedLedger` (🏛️ Bancos — Configuración) + `Config['sharedLedger'].mode` (`warn` de fábrica | `block`).
- **Colecciones de la base común:** `transfers` (`_id` = clave; `app`, `state` `claimed` → `charged`, `token`; TTL 180 d), `receipts` (imagen /
  COELSA), `unlinked` (cargas a mano sin transferencia, 3 d), `people` (hash de titular → apps donde cargó), `apps` (latido), `events`. Titulares, CUIT
  y CBU van como sha256 (minimización, no anonimato). Los usuarios van en claro.
- **Claves:** `c:<COELSA>` y `m:<banco>:<movementId>` (`movementId` = id del aviso de hgcash, o `fp:…` de Finpro). Se reclaman todas o ninguna. Cambiar cómo se
  arma un `movementId`, `_normName`, `_bankFromKey` o el mínimo de letras rompe la coincidencia con las otras apps (el test lo compara).
- **Reclamo:** `_sharedClaim` antes de `girox.depositToUser` en `hgcashAutoCarga` (automática y asignada) y en `POST /api/admin/deposit` (transferencia
  elegida, o la de `_hgManualCandidate`). `_sharedRelease` solo si no se llegó a llamar a la plataforma o `_sharedNotCharged(result)` (4xx con
  código de 1girox, o 422; nunca 408 / 409 / 425 / 429 ni un 403 HTML): un corte o 5xx queda tomado y la otra app lo manda a revisión.
- **Frena (`block`):** ya CARGADA en otra app ⇒ `duplicate` + `BankMovement.sharedTakenBy`; tomada sin terminar o base caída ⇒ `needs_review`.
  Asignada con la base caída: se puede forzar. Manual con la base caída: carga con nota. Manual con transferencia ajena: 409 `SHARED_TAKEN`; se puede
  confirmar (`sharedForce`) solo si el cajero NO la eligió, y entonces queda excluida del consumo posterior (`_shNotThis`, lista)
  y se busca y reclama la SIGUIENTE transferencia igual (#251b). `shadow_matched` (24 h) es candidata solo con el registro prendido.
- **Candidata no elegida (no está reservada):** se suelta con `_sharedReleaseManual`, solo si sigue con el mismo estado e intentos con que se la vio (la
  automática de esta app puede estar pagándola con ese reclamo); si no, queda tomada hasta que se cargue o se use "Soltar".
- **Intento propio sin resolver (`_sharedDoubt`: `chargeAttempts > 0`, texto de corte o `SIN CONFIRMAR`):** si otra app la cargó, el ciclo solo pone
  `sharedTakenBy`; la automática la deja en `needs_review` con nota; se cierra (`duplicate`, con la duda en `chargeError`) al asignarla o forzarla una
  persona. `_sharedMarkDoubt` escribe `SIN CONFIRMAR` en una carga a mano dudosa.
- **Carga a mano sin transferencia:** `_sharedNoteUnlinked` anota `c:<COELSA>` como cargada si hay un único comprobante que coincide y no se forzó.
- **`_sharedSyncTick` (1 min):** anota lo cargado acá en los últimos 3 días (`sharedSync`: `ok` | `conflict` = POSIBLE CARGA DOBLE, chat + Telegram),
  marca lo pendiente que cargó otra app y lee el historial de titulares (`Config['sharedledgerpeople']`).
- **Reclamo sin terminar de otra app:** 🏦 Banco → "🔓 Soltar" (admin general; más de 30 min y nunca algo ya cargado).
