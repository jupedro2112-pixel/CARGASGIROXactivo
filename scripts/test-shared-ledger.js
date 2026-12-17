// #251 Registro compartido entre apps (réplica de AUTOREEMBOLSOSjygactivo, sin sus #252 / #253). Corre el código REAL de server.js (bloques, hgcashAutoCarga y la
// ruta de carga manual) y el servicio REAL, con DOS apps simuladas sobre una misma base común de mentira.
// Uso: node scripts/test-shared-ledger.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const srv = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
let ok = 0, fail = 0;
const t = (n, c, extra) => { if (c) { ok++; console.log('✓ ' + n); } else { fail++; console.log('✗ ' + n + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); } };
const cut = (a, b, inc) => { const i = srv.indexOf(a), j = srv.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encontré ' + a); return srv.slice(i, j) + (inc ? b : ''); };
const fnSrc = (head) => cut(head, '\n}\n', true);

// ── mini Mongo ──
const V = (x) => (x instanceof Date ? x.getTime() : x);
const get = (d, k) => k.split('.').reduce((o, p) => (o == null ? undefined : o[p]), d);
const hit = (d, q) => Object.keys(q || {}).every((k) => {
  if (k === '$or') return q.$or.some((s) => hit(d, s));
  const c = q[k], v = get(d, k);
  if (c === null) return v == null;
  if (c instanceof RegExp) return typeof v === 'string' && c.test(v);
  if (typeof c !== 'object' || c instanceof Date) return V(v) === V(c);
  return Object.keys(c).every((o) => { const x = c[o];
    if (o === '$in') return x.some((y) => (y === null ? v == null : V(y) === V(v)) || (Array.isArray(v) && v.includes(y)));
    if (o === '$nin') return !x.some((y) => (y === null ? v == null : V(y) === V(v)));
    if (o === '$ne') return x === null ? v != null : V(v) !== V(x);
    if (o === '$exists') return (v !== undefined) === x;
    if (v == null) return false;
    if (o === '$gte') return V(v) >= V(x); if (o === '$gt') return V(v) > V(x); if (o === '$lte') return V(v) <= V(x); if (o === '$lt') return V(v) < V(x);
    throw new Error('operador ' + o); });
});
const setp = (d, k, v) => { const p = k.split('.'); let o = d; while (p.length > 1) { const a = p.shift(); o = o[a] = o[a] || {}; } o[p[0]] = v; };
const apply = (d, u, ins) => { for (const k in (u.$set || {})) setp(d, k, u.$set[k]); for (const k in (u.$unset || {})) delete d[k]; for (const k in (u.$inc || {})) d[k] = (d[k] || 0) + u.$inc[k]; if (ins) for (const k in (u.$setOnInsert || {})) setp(d, k, u.$setOnInsert[k]); };
const dupErr = () => Object.assign(new Error('E11000'), { code: 11000 });
const cursor = (get0) => { const s = { sort(o) { s.o = o; return s; }, limit(n) { s.n = n; return s; }, select() { return s; }, lean() { return s; }, toArray: () => Promise.resolve(s.run()),
  run() { let r = get0(); if (Array.isArray(r)) { if (s.o) { const [k, dir] = Object.entries(s.o)[0]; r = r.slice().sort((a, b) => dir * ((V(a[k]) || 0) - (V(b[k]) || 0))); } if (s.n) r = r.slice(0, s.n); return r.map((x) => ({ ...x })); } return r ? { ...r } : null; },
  then(a, b) { return Promise.resolve().then(() => s.run()).then(a, b); } }; return s; };
function coll(uniq, rows) {
  rows = rows || [];
  const upd = (q, u, o) => { const d = rows.find((r) => hit(r, q)); if (d) { apply(d, u); return { d, modifiedCount: 1, matchedCount: 1 }; }
    if (o && o.upsert) { if (q[uniq] != null && rows.some((r) => r[uniq] === q[uniq])) throw dupErr(); const n = {}; for (const k in q) if (typeof q[k] !== 'object') n[k] = q[k]; apply(n, u, true); rows.push(n); return { d: n, modifiedCount: 0, matchedCount: 0 }; } return { d: null, modifiedCount: 0, matchedCount: 0 }; };
  const c = { rows, find: (q) => cursor(() => rows.filter((r) => hit(r, q))), findOne: (q) => cursor(() => rows.find((r) => hit(r, q)) || null),
    insertOne: async (d) => { if (uniq && d[uniq] != null && rows.some((r) => r[uniq] === d[uniq])) throw dupErr(); rows.push({ ...d }); return {}; }, create: async (d) => { await c.insertOne(d); return d; },
    updateOne: async (q, u, o) => upd(q, u, o), findOneAndUpdate: (q, u, o) => { const b = rows.find((r) => hit(r, q)), prev = b && { ...b }; const r = upd(q, u, o); const out = o && o.new === false ? prev : (r.d && { ...r.d }); const p = Promise.resolve(out || null); p.lean = () => p; return p; },
    deleteOne: async (q) => { const i = rows.findIndex((r) => hit(r, q)); if (i >= 0) rows.splice(i, 1); return { deletedCount: i >= 0 ? 1 : 0 }; },
    deleteMany: async (q) => { let n = 0; for (let i = rows.length - 1; i >= 0; i--) if (hit(rows[i], q)) { rows.splice(i, 1); n++; } return { deletedCount: n }; },
    countDocuments: async (q) => rows.filter((r) => hit(r, q)).length, bulkWrite: async (ops) => { for (const o of ops) upd(o.updateOne.filter, o.updateOne.update, { upsert: o.updateOne.upsert }); }, createIndex: async () => {} };
  return c;
}
let shared, sharedDown = false;
const freshShared = () => { const cs = {}; shared = { cs, collection: (n) => { if (sharedDown) throw new Error('mongodb+srv://u:CLAVE@x/y caída'); return cs[n] || (cs[n] = coll('_id')); } }; };

// ── una app: server.js de verdad con todo lo demás de mentira ──
const CODE = [
  fnSrc('function _normName(s) {'), fnSrc('function _nameMatch(a, b) {'), cut('const BANK_IDENTITY_STATES', '\n', true), cut('const BANK_IDENTITY_MIN_NAME', '\n', true),
  fnSrc('function _bankFromKey(fromName) {'), fnSrc('function _bankIdentityOr(mov) {'), fnSrc('async function _bankReleaseClaim('),
  cut('// ===== #251 REGISTRO COMPARTIDO =====', '// ===== fin #251'), cut('const HGCASH_MAX_CHARGE_ATTEMPTS', '\n', true), fnSrc('async function hgcashHandleChargeFailure('),
  fnSrc('async function hgcashAutoCarga({'), fnSrc('async function _hgManualCandidate('), fnSrc('async function hgcashConsumeOnManualDeposit('),
].join('\n');
const DEP = cut("app.post('/api/admin/deposit'", "\n});\n", true);
const A = '20301112223', mk = (id, o) => Object.assign({ movementId: id, provider: 'hgcash', direction: 'Inbound', matchStatus: 'pending', status: 'done', amount: 5000, fromName: 'JUAN PEREZ', fromKey: 'JUAN PEREZ', coelsaCode: 'XJ8G7V957G41YMXDNEMPYR', createdAt: new Date(Date.now() - 2 * 60000) }, o);
function mkApp(name, over) {
  delete require.cache[require.resolve('../src/services/sharedLedger')];
  const ledger = require('../src/services/sharedLedger'); ledger._reset(async () => { if (sharedDown) throw new Error('mongodb+srv://u:CLAVE@x/y caída'); return shared; });
  const W = { name, refs: [], cfg: {}, flags: { sharedLedger: true }, notes: [], paid: [], tg: [], routes: {}, ledger, hg: { enabled: true, mode: 'auto', ownCbus: [] }, plat: async () => ({ success: true, data: {} }),
    mov: coll('movementId'), comp: coll('id'), tx: coll('id'), charge: coll('chargeKey'), user: coll('id', [{ id: 'u1', username: 'juan1', role: 'user', isActive: true }, { id: 'u2', username: 'otro2', role: 'user', isActive: true }]) };
  Object.assign(W, over);
  const stub = () => { const f = function () { return Promise.resolve(null); }; return f; };
  const env = { process: { env: { BANK_SHARED_APP: name } }, console: { log() {}, error(...z) { if (process.env.DEBUG) console.log(...z); }, warn() {} }, Date, Math, Number, String, Boolean, Object, Array, Set, Map, Promise, JSON, Error, isNaN, parseInt, parseFloat, RegExp, undefined,
    sharedLedger: ledger, BankMovement: W.mov, Comprobante: W.comp, Transaction: W.tx, HgcashCharge: W.charge, User: W.user, Command: coll('name'), Message: coll('id'),
    featureFlags: { KEY: 'features', isOn: async (k) => !W.cfgDown && !!W.flags[k] }, Config: { findOne: ({ key }) => ({ select: () => ({ lean: async () => { if (W.cfgDown) throw new Error('base'); const v = key === 'features' ? W.flags : W.cfg[Object.keys(W.cfg).find((k) => k.toLowerCase() === key)]; return v === undefined ? null : { value: v }; } }) }) }, getConfig: async (k, d) => (k in W.cfg ? W.cfg[k] : d), onFeaturesChanged: (f) => { W.onFlags = f; }, setConfig: async (k, v) => { W.cfg[k] = v; return true; },
    _emitAdminOnlyChatNote: async (id, u, c) => { W.notes.push(c); }, logger: { info() {}, warn(m) { W.warn = (W.warn || []).concat(m); }, error() {} }, telegramAlert: { isEnabled: () => true, esc: (x) => x, send: async (m) => { W.tg.push(m); } },
    _projectLabel: () => 'proyecto', _digits: (s) => String(s || '').replace(/\D/g, ''), _amountsEqual: (a, b) => Math.abs(Number(a) - Number(b)) < 0.01, _emitHgcashUpdate() {}, _bankLabel: () => 'hgcash',
    getHgcashConfig: async () => W.hg, _bankCfgForMovement: async () => W.hg, _statusAccredited: (s) => s === 'done', _hgMovementAutoOff: () => W.autoOff || null,
    _comprobanteMatchesMovement: (c, m) => c.amount === m.amount && env._nameMatch0(c.originHolder, m.fromName), _nameMatch0: (a, b) => String(a || '').toUpperCase() === String(b || '').toUpperCase(),
    girox: { depositToUser: async (u, a, d, ref) => { W.refs.push(ref); const r = await W.plat(u, a); if (r && r.success) W.paid.push([u, a]); return r; }, getUserBalance: async () => ({ success: false }), getUserBalanceWithRetry: async () => ({ success: false }), claimPendingBonus: async () => ({ success: true }), errToString: (e) => String(e) },
    _pendingBonusFor: async () => ({ total: 0, parts: [] }), revertAutoPromoPercent: async () => { W.loteRev = (W.loteRev || 0) + 1; }, _loteBonusAmount: () => 100, getInstallBonusConfig: async () => ({ enabled: false }),
    uuidv4: () => 'tx' + Math.random(), fbAdsWebhook: { notify() {} }, outboundWebhook: { notify() {} }, setInterval() {}, setTimeout: () => ({ unref() {} }), io: { to: () => ({ emit() {} }) }, connectedUsers: new Map(), metaCapi: { track: async () => {}, valueCategory: () => null }, resolveSysContent: () => null,
    getGeneralDepositBonusConfig: async () => ({ active: false }), _rouletteHasAppInstalled: () => false, HGCASH_APP_BONUS_20_UNTIL: new Date(0), getHgcashAppBonusConfig: async () => ({}), claimAutoPromoPercent: async () => ({}), getBankShown: async () => 'manual',
    _isGeneralAdminReq: (r) => r.user.role === 'admin', adminMiddleware: 0, authMiddleware: 0, depositorMiddleware: 0, _bankMultiAccountForUser: async () => null, _findHolderConflict: async () => null,
    _dniCbuLearnFromMovement: async () => { W.learned = true; }, 
    app: { get: (p, ...h) => { W.routes['GET ' + p] = h[h.length - 1]; }, post: (p, ...h) => { W.routes['POST ' + p] = h[h.length - 1]; } } };
  const scope = new Proxy(env, { has: (o, k) => k !== 'arguments' && typeof k === 'string', get: (o, k) => (k === Symbol.unscopables ? undefined : (k in o ? o[k] : (o[k] = stub()))) });
  W.F = new Function('S', 'with (S) { ' + CODE + '\n' + DEP + '\nreturn { _sharedClaim, _sharedSyncTick, _sharedReceiptCheck, _sharedNotCharged, _sharedPeople, hgcashAutoCarga }; }')(scope); W.env = env;
  W.call = async (route, body, role) => { const out = { code: 200 }; const res = { headersSent: false, status(c) { out.code = c; return res; }, json(j) { out.j = j; res.headersSent = true; return res; } }; await W.routes[route]({ body: body || {}, query: {}, params: {}, user: { role: role || 'admin', username: 'cajero', userId: 'a' } }, res); return out; };
  W.load = (m, comp) => { if (!W.mov.rows.some((x) => x.movementId === m.movementId)) W.mov.rows.push({ ...m }); return W.F.hgcashAutoCarga({ movement: m, comprobante: comp || null, mode: 'auto', assign: comp ? null : { user: W.user.rows[0], agent: 'cajero' } }); };
  W.m = (id) => W.mov.rows.find((x) => x.movementId === id);
  return W;
}
const RECHAZO = { success: false, error: 'no', code: 'validation_error', httpStatus: 422 }, CORTE = { success: false, error: 'La plataforma está demorada. Reintentá en un momento.', code: 'ECONNABORTED', httpStatus: null };
const pair = (mode) => { sharedDown = false; freshShared(); const a = mkApp('a.com'), b = mkApp('b.com'); if (mode) { a.cfg.sharedLedger = { mode }; b.cfg.sharedLedger = { mode }; } return [a, b]; };
const tick = () => new Promise((r) => setTimeout(r, 15));

(async () => {
  process.env.BANK_SHARED_URI = 'mongodb+srv://u:CLAVE@x/y';
  let a, b, r;
  // ── servicio ──
  [a, b] = pair('block'); const L = a.ledger;
  t('claves: COELSA normalizado + id del aviso', JSON.stringify(L.transferKeys(mk('m1', { coelsaCode: ' xj8g7v957g41ymxdnempyr ' }))) === '["c:XJ8G7V957G41YMXDNEMPYR","m:hgcash:m1"]');
  t('un "COELSA" numérico o corto no sirve de clave', L.normCoelsa('123456789012345678901234') === null && L.normCoelsa('ABC123') === null);
  r = await Promise.all(Array.from({ length: 20 }, (_, i) => (i % 2 ? a : b).ledger.claim(i % 2 ? 'a.com' : 'b.com', ['c:K'], {})));
  t('20 reclamos a la vez ⇒ una sola app', r.filter((x) => x.ok).length === 10 && r.filter((x) => x.taken).length === 10 && new Set(r.map((x, i) => (x.ok ? i % 2 : null)).filter((x) => x !== null)).size === 1);
  await L.claim('a.com', ['c:Z'], {}); r = await b.ledger.claim('b.com', ['m:nuevo', 'c:Z'], {});
  t('si una clave es de otra app no queda ninguna tomada', r.taken && r.taken.app === 'a.com' && !shared.cs.transfers.rows.some((x) => x._id === 'm:nuevo'));
  await L.markCharged('a.com', ['c:Z'], {}); await L.release('a.com', ['c:Z'], 'x'); r = await L.forceRelease('c:Z');
  t('lo cargado no se suelta nunca', r.released === 0 && shared.cs.transfers.rows.some((x) => x._id === 'c:Z' && x.state === 'charged'));

  // ── carga automática en dos apps ──
  const comp = { id: 'c1', userId: 'u1', amount: 5000, originHolder: 'Juan Perez', isComprobante: true, createdAt: new Date(), bankMatchStatus: 'none' };
  [a, b] = pair('block'); a.comp.rows.push({ ...comp }); b.comp.rows.push({ ...comp });
  let rs = await Promise.all([a.load(mk('m1'), comp), b.load(mk('m1'), comp)]);
  t('FRENAR: la misma transferencia en dos apps a la vez ⇒ se paga UNA', a.paid.length + b.paid.length === 1, [a.paid, b.paid, rs]);
  [a, b] = pair('block'); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); r = await b.load(mk('otro-id'), null);
  t('FRENAR: mismo COELSA con otro id ⇒ tampoco', r.reason === 'shared_taken' && b.paid.length === 0 && b.m('otro-id').matchStatus === 'duplicate' && b.m('otro-id').sharedTakenBy === 'a.com');
  t('FRENAR: deja nota con la app y el usuario, y suelta su candado local', /YA SE CARGÓ.*a\.com \(@juan1\)/.test(b.notes.join()) && b.charge.rows.length === 0);
  [a, b] = pair(); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); r = await b.load(mk('m1'), null);
  t('MODO AVISO (de fábrica): carga igual y avisa', r.ok && b.paid.length === 1 && /MODO AVISO/.test(b.notes.join()));
  await b.F._sharedSyncTick(); await b.F._sharedSyncTick();
  t('…y la carga doble se alerta UNA vez (chat + Telegram)', b.notes.filter((n) => /POSIBLE CARGA DOBLE/.test(n)).length === 1 && b.tg.length === 1 && b.m('m1').sharedSync === 'conflict');
  [a, b] = pair(); a.flags.sharedLedger = false; await a.load(mk('m1'), null); await a.F._sharedSyncTick();
  t('apagado: no toca la base común', a.paid.length === 1 && !shared.cs.transfers);

  // ── sin base común ──
  [a] = pair('block'); sharedDown = true; a.comp.rows.push({ ...comp }); r = await a.load(mk('m1'), comp);
  t('FRENAR + base caída: la automática va a revisión', r.reason === 'shared_unavailable' && a.paid.length === 0 && a.m('m1').matchStatus === 'needs_review');
  r = await a.F.hgcashAutoCarga({ movement: a.m('m1'), comprobante: null, mode: 'auto', assign: { user: a.user.rows[0], agent: 'x', force: true } });
  t('…y una persona la puede forzar, con nota', r.ok && a.paid.length === 1 && /SIN poder consultar/.test(a.notes.join()));
  t('la dirección de la base (con la clave) nunca sale en un log', !/CLAVE/.test(JSON.stringify(a.warn) + JSON.stringify(a.ledger.status())), a.warn);
  [a] = pair(); sharedDown = true; r = await a.load(mk('m1'), null); t('MODO AVISO + base caída: carga normal', r.ok);

  // ── resultado de la plataforma ──
  [a, b] = pair('block'); a.plat = async () => RECHAZO; await a.load(mk('m1'), null); await tick(); r = await b.load(mk('m1'), null);
  t('la plataforma rechazó ⇒ se suelta y la otra app puede', r.ok);
  [a, b] = pair('block'); a.plat = async () => CORTE; await a.load(mk('m1'), null); await tick(); r = await b.load(mk('m1'), null);
  t('resultado dudoso ⇒ queda tomada: la otra NO carga (a revisión, no "duplicada")', r.reason === 'shared_taken' && b.m('m1').matchStatus === 'needs_review');
  [a, b] = pair('block'); a.plat = async () => { throw new Error('corte'); }; await a.load(mk('m1'), null); await tick(); r = await b.load(mk('m1'), null); t('excepción ambigua ⇒ queda tomada', r.reason === 'shared_taken');
  for (const [n, o] of [['503', { httpStatus: 503 }], ['429', { httpStatus: 429 }], ['límite local', { httpStatus: null, code: 'rate_limited_local' }]]) { [a, b] = pair('block'); a.plat = async () => ({ success: false, error: 'x', ...o }); await a.load(mk('m1'), null); r = await b.load(mk('m1'), null); t('la plataforma contestó ' + n + ' ⇒ queda tomada', r.reason === 'shared_taken'); }
  t('rechazo limpio = 4xx (salvo 408 / 429) o ni siquiera se mandó', [404, 422, 403].every((x) => a.F._sharedNotCharged({ httpStatus: x, code: 'player_not_found' })) && a.F._sharedNotCharged({ httpStatus: 422, code: 'http_422' }) && !a.F._sharedNotCharged({ httpStatus: 403, code: 'http_403' }) && [408, 409, 425, 429, 500, 502, null, undefined].every((x) => !a.F._sharedNotCharged({ httpStatus: x, code: 'x' })) && a.F._sharedNotCharged({ code: 'not_configured', httpStatus: null }) && a.F._sharedNotCharged({ code: 'invalid_amount' }) && !a.F._sharedNotCharged(null));
  [a, b] = pair('block'); a.plat = async () => CORTE; a.comp.rows.push({ ...comp }); await a.load(mk('m1'), comp);
  t('un corte sigue reintentándose ACÁ como siempre (pendiente, sin candado)', a.m('m1').matchStatus === 'pending' && a.charge.rows.length === 0 && a.comp.rows[0].bankMatchStatus === 'pending' && a.m('m1').chargeAttempts === 1, a.m('m1'));
  a.plat = async () => ({ success: true, data: {} }); r = await a.load(a.m('m1'), a.comp.rows[0]); t('…y el reintento propio no se frena con su mismo reclamo, con la MISMA reference', r.ok && a.paid.length === 1 && a.refs.length === 2 && a.refs[0] === a.refs[1], [r, a.refs]);
  [a, b] = pair('block'); a.comp.rows.push({ ...comp }); a.env._pendingBonusFor = null; a.env.claimAutoPromoPercent = async () => { throw new Error('lote'); }; a.env._wagerPlanFor = async () => null; r = await a.load(mk('m1'), comp); t('un fallo al calcular bonos no cambia nada: carga y queda anotada', r.ok && shared.cs.transfers.rows.length === 2);
  [a, b] = pair('block'); await a.ledger.claim('z.com', ['m:hgcash:m1'], {}); a.env.claimAutoPromoPercent = async () => ({ claimed: true, pct: 10 }); r = await a.load(mk('m1'), null);
  t('si frena, el bono de lote reservado se devuelve', r.reason === 'shared_taken' && a.loteRev === 1 && a.paid.length === 0);
  await a.ledger.claim('a.com', ['c:VIEJA'], {}); shared.cs.transfers.rows.find((x) => x._id === 'c:VIEJA').at = new Date(Date.now() - 3600000);
  t('salida de emergencia: un reclamo viejo sin cargar se puede soltar', (await b.ledger.forceRelease('c:VIEJA')).released === 1);

  // ── apagado = igual que antes ──
  [a] = pair(); a.flags.sharedLedger = false; a.comp.rows.push({ ...comp }); a.ledger.claim = a.ledger.release = a.ledger.lookup = a.ledger.receipt = a.ledger.heartbeat = () => { throw new Error('tocó el registro'); };
  r = await a.load(mk('m1'), comp); t('apagado: la automática carga igual', r.ok && a.paid.length === 1 && a.m('m1').matchStatus === 'auto_charged' && !('sharedSync' in a.m('m1')) && a.refs[0] === 'vip-hg-XJ8G7V957G41YMXDNEMPYR', [r, a.refs]);
  a.mov.rows.push(mk('m2', { matchedUserId: 'u1', coelsaCode: null })); r = await a.call('POST /api/admin/deposit', { userId: 'u1', amount: 5000 }); t('apagado: la carga a mano consume la transferencia por monto, como siempre', r.code === 200 && a.paid.length === 2 && a.m('m2').matchStatus === 'manual_charged' && a.m('m2').chargeSource === 'legacy_amount', [r, a.m('m2')]);
  a.comp.rows.push({ ...comp, id: 'c9', bankMatchStatus: 'none' }); a.mov.rows.push(mk('m3', { coelsaCode: null })); r = await a.call('POST /api/admin/deposit', { userId: 'u1', amount: 5000 }); t('apagado: …y por titular del comprobante', a.m('m3').matchStatus === 'manual_charged' && a.m('m3').chargeSource === 'legacy_name', a.m('m3'));
  await a.F._sharedSyncTick(); await a.F._sharedReceiptCheck({ imageHash: 'h', userId: 'u1' }); r = await a.call('GET /api/admin/shared-ledger'); t('apagado: la tarjeta contesta 404 y nada toca el registro', r.code === 404 && !shared.cs.transfers && a.notes.every((n) => !/🔗/.test(n)));

  // ── sincronización ──
  [a, b] = pair('block'); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); b.mov.rows.push(mk('m1'), mk('m9', { coelsaCode: 'AAAAAAAAAAAAAAAAAAAAA9', matchStatus: 'needs_review', chargeError: 'La plataforma está demorada. Reintentá en un momento.' }));
  await a.ledger.markCharged('a.com', ['m:hgcash:m9'], {}); await b.F._sharedSyncTick();
  t('lo pendiente que ya cargó otra app sale de la bandeja', b.m('m1').matchStatus === 'duplicate' && /ya cargada en a\.com/.test(b.m('m1').chargeError));
  t('una carga propia en duda NO se cierra sola', b.m('m9').matchStatus === 'needs_review' && b.m('m9').sharedTakenBy === 'a.com');
  t('la base común no guarda nombres en claro', !/JUAN PEREZ/i.test(JSON.stringify(shared.cs.transfers.rows.concat(shared.cs.people.rows))));
  a.comp.rows.push({ id: 'x' }); await a.F._sharedReceiptCheck({ imageHash: 'h1', userId: 'u1', username: 'juan1' }); await b.F._sharedReceiptCheck({ imageHash: 'h1', userId: 'u2', username: 'otro2' });
  t('el mismo comprobante en otra app ⇒ aviso', /MISMO comprobante.*a\.com/.test(b.notes.join()));

  // ── carga manual ──
  const D = 'POST /api/admin/deposit';
  [a, b] = pair('block'); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); b.comp.rows.push({ ...comp, coelsaCode: 'XJ8G7V957G41YMXDNEMPYR' });
  r = await b.call(D, { userId: 'u1', amount: 5000 }); t('manual sin transferencia: el COELSA del comprobante ya está en otra app ⇒ 409, se puede forzar', r.code === 409 && r.j.canForce === true && b.paid.length === 0, r);
  r = await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true }); t('…forzada ⇒ carga', b.paid.length === 1, r);
  b.paid.length = 0; b.mov.rows.push(mk('m1')); r = await b.call(D, { userId: 'u1', amount: 5000, movementId: 'm1', sharedForce: true });
  t('manual eligiendo la transferencia que ya cargó otra app ⇒ nunca, ni forzando', r.code === 409 && r.j.canForce === false && b.paid.length === 0 && b.m('m1').matchStatus === 'duplicate', r);
  [a] = pair('block'); sharedDown = true; a.mov.rows.push(mk('m1')); r = await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); t('manual con la base caída ⇒ carga con advertencia', a.paid.length === 1 && /SIN poder consultar/.test(a.notes.join()), r);
  [a, b] = pair('block'); a.plat = async () => RECHAZO; a.mov.rows.push(mk('m1')); await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); await tick(); t('manual rechazada ⇒ se suelta', shared.cs.transfers.rows.length === 0 && a.m('m1').matchStatus === 'pending');

  // ── la transferencia que el consumo por monto / titular encontraría (acá no se reserva: solo se busca) ──
  [a, b] = pair('block'); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); r = await b.call(D, { userId: 'u1', amount: 5000 });
  t('manual sin elegir: reclama la candidata, carga y la deja vinculada', r.code === 200 && b.paid.length === 1 && b.m('m1').matchStatus === 'manual_charged' && shared.cs.transfers.rows.some((x) => x._id === 'm:hgcash:m1' && x.app === 'b.com'), r);
  [a, b] = pair('block'); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); r = await b.call(D, { userId: 'u1', amount: 5000 });
  t('manual sin elegir: la candidata ya la cargó otra app ⇒ 409 y sale de la bandeja', r.code === 409 && r.j.canForce && b.paid.length === 0 && b.m('m1').matchStatus === 'duplicate' && b.m('m1').sharedTakenBy === 'a.com', [r, b.m('m1')]);
  [a, b] = pair(); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); r = await b.call(D, { userId: 'u1', amount: 5000 });
  t('manual en MODO AVISO: carga igual y avisa', r.code === 200 && b.paid.length === 1 && /MODO AVISO/.test(b.notes.join()), r);
  [a, b] = pair('block'); a.plat = async () => { throw new Error('corte'); }; a.mov.rows.push(mk('m1')); r = await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); await tick(); r = [r, await b.load(mk('m1'), null)];
  t('manual con excepción después de llamar a la plataforma ⇒ queda tomada', r[0].code === 500 && r[1].reason === 'shared_taken', r);
  [a, b] = pair('block'); a.plat = async () => CORTE; a.mov.rows.push(mk('m1')); await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); r = await b.load(mk('m1'), null); t('manual con un corte ⇒ queda tomada', r.reason === 'shared_taken' && a.m('m1').matchStatus === 'pending');
  [a, b] = pair('block'); a.env.claimAutoPromoPercent = async () => { throw new Error('base'); }; a.mov.rows.push(mk('m1')); r = await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); await tick(); t('manual que falla ANTES de la plataforma ⇒ se suelta', r.code === 500 && a.paid.length === 0 && shared.cs.transfers.rows.length === 0 && a.m('m1').matchStatus === 'pending', r);
  [a, b] = pair('block'); await a.ledger.claim('a.com', ['m:hgcash:m1'], {}); a.plat = async () => CORTE; b.mov.rows.push(mk('m1')); r = await b.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); t('elegida y solo TOMADA por otra app ⇒ 409, sigue en la bandeja con el motivo', r.code === 409 && b.m('m1').matchStatus === 'pending' && /^tomada \(sin terminar\) en a\.com/.test(b.m('m1').chargeError));
  shared.cs.transfers.rows.forEach((x) => { x.at = new Date(Date.now() - 3600000); }); r = await b.call('POST /api/admin/shared-ledger/release', { movementId: 'm1' }); t('🔓 Soltar: a los 30 min la libera y limpia el motivo', r.j.released === 1 && b.m('m1').chargeError === null, r);
  [a, b] = pair('warn'); a.cfg.sharedLedger = { mode: 'block' }; a.plat = async () => CORTE; await a.load(mk('m1'), null); a.m('m1').chargeError = null; await b.load(mk('m1'), null); await b.F._sharedSyncTick(); await a.F._sharedSyncTick();
  t('carga propia en duda que después cargó otra app: se marca pero NO se cierra sola', a.m('m1').matchStatus === 'pending' && a.m('m1').sharedTakenBy === 'b.com', a.m('m1'));

  // ── Finpro + compatibilidad de claves y hashes con AUTOREEMBOLSOSjygactivo ──
  {
    const build = (source) => { const c2 = (x, y) => { const i = source.indexOf(x), j = source.indexOf(y, i); if (i < 0 || j < 0) throw new Error(x); return source.slice(i, j) + y; };
      const M = coll('movementId');
      const f = new Function('BankMovement', '_fpAccountForCvu', '_fpHolderOf', '_fpAccountLabel', '_emitHgcashUpdate', 'logger', 'dniCbu',
        [c2('function _normName(s) {', '\n}\n'), c2('const BANK_IDENTITY_MIN_NAME', '\n'), c2('function _bankFromKey(fromName) {', '\n}\n'), c2('function _digits(s)', '}\n'), c2('async function _finproIngestIncoming(', '\n}\n'), c2('function _sharedNameHash(', '}\n'), c2('function _sharedPeople(', '\n}\n')].join('\n').replace(/^/, "const sharedLedger = require('SVC');\n").replace("require('SVC')", 'arguments[7]') + '\nreturn { _finproIngestIncoming, _sharedPeople };')(M, () => null, () => null, () => '', () => {}, { info() {} }, { coelsaMark: () => null }, a.ledger);
      const hook = c2("movementId: String(p.id)", 'raw: p'); const hg = (p) => new Function('p', '_bankFromKey', 'amountNum', 'matchedKey', 'return { ' + hook + ' };')(p, () => null, 1, null);
      return { ...f, hg }; };
    const aviso = { id: 'a1b2-C3', coelsaCode: 'xj8g7v957g41ymxdnempyr', fromName: 'José  Ñandú-Pérez' }, fp = { id: 987, amount: 5000, coelsaId: 'XJ8G7V957G41YMXDNEMPYR', fromName: 'José Pérez', fromCvu: '0000003100012345678901', fromCuit: '20-30111222-3' };
    const sum = async (x) => { const out = [a.ledger.transferKeys(x.hg(aviso)), x._sharedPeople({ fromName: 'José  Ñandú-Pérez', fromCBU: ' 0000003100012345678901', fromCUIT: '20-30111222-3' }), x._sharedPeople({ fromName: 'Ana', fromCBU: '123' })];
      for (const n of [fp, { ...fp, id: null }, { ...fp, id: null, coelsaId: null, authorizationCode: 'AUT1' }]) { const z = await x._finproIngestIncoming({ ...n, coelsaId: n.coelsaId && n.id ? n.coelsaId : (n.coelsaId ? 'YJ8G7V957G41YMXDNEMPYR' : null) }, 'webhook'); out.push(a.ledger.transferKeys(z.movement)); out.push(x._sharedPeople(z.movement)); } return JSON.stringify(out); };
    const mine = await sum(build(srv)); const GOLD = '0669740090323325ad0c2112a13e8eab3682fb35c4f0ddd5c76173b3341fb4d2';
    t('claves del banco y hashes del titular: los que da el código del origen (valor fijo)', crypto.createHash('sha256').update(mine).digest('hex') === GOLD, [crypto.createHash('sha256').update(mine).digest('hex'), mine]);
    const other = path.join(root, '..', 'AUTOREEMBOLSOSjygactivo');
    if (fs.existsSync(path.join(other, 'server.js'))) {
      t('…y contra el repo del origen, en vivo', (await sum(build(fs.readFileSync(path.join(other, 'server.js'), 'utf8')))) === mine);
      t('el servicio es la misma copia, byte a byte', fs.readFileSync(path.join(other, 'src/services/sharedLedger.js')).equals(fs.readFileSync(path.join(root, 'src/services/sharedLedger.js'))));
    }
  }

  // ── auditoría 2026-12-16 ──
  // M3: la base contesta después de agotada la espera
  [a, b] = pair('block'); shared.collection('transfers'); const col = shared.cs.transfers, ins = col.insertOne; col.insertOne = async (d) => { await new Promise((z) => setTimeout(z, 3300)); return ins(d); };
  r = await a.ledger.claim('a.com', ['c:L1', 'm:L1'], {}); col.insertOne = ins; await new Promise((z) => setTimeout(z, 600)); t('M3: un reclamo que se inserta tarde no queda colgado', r.unavailable && col.rows.length === 0, col.rows);
  const t0 = Date.now(); r = await a.ledger.claim('a.com', ['c:L2'], {}); t('N5: tras una espera agotada hay pausa: la carga siguiente no demora', r.unavailable && Date.now() - t0 < 200);
  [a, b] = pair('block'); shared.collection('people').bulkWrite = () => new Promise(() => {}); a.ledger.touchPeople('a.com', ['h']); shared.collection('events').insertOne = () => new Promise(() => {}); await a.ledger.event('a.com', 'x', {}); r = await a.ledger.claim('a.com', ['c:H5'], {});
  t('H5: una tarea de fondo lenta no frena las cargas', r.ok === true, r);
  [a, b] = pair('block'); for (let z = 0; z < 450; z++) a.mov.rows.push(mk('h' + z, { matchStatus: 'auto_charged', sharedSync: 'ok', fromName: 'PERSONA NUMERO ' + z, createdAt: new Date(Date.now() - 90 * 86400000 + z) })); await a.F._sharedSyncTick();
  t('H5: el historial se lee entero, de a tandas', a.cfg.sharedledgerpeople.done === true && shared.cs.people.rows.length === 450, shared.cs.people.rows.length);
  [a, b] = pair('block'); a.plat = async () => RECHAZO; shared.collection('transfers'); const del = shared.cs.transfers.deleteMany; shared.cs.transfers.deleteMany = async (q) => { await new Promise((z) => setTimeout(z, 200)); return del(q); };
  a.mov.rows.push(mk('m1')); await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); a.plat = async () => ({ success: true, data: {} }); await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); await new Promise((z) => setTimeout(z, 300)); r = await b.load(mk('m1'), null);
  t('N3: reintento inmediato con la base lenta ⇒ sigue registrada y la otra app no carga', a.paid.length === 1 && b.paid.length === 0 && r.reason === 'shared_taken', [a.paid, b.paid]);
  [a, b] = pair('block'); await a.ledger.claim('a.com', ['c:AMB'], {}); r = await a.ledger.claim('a.com', ['c:AMB'], {}); await a.ledger.release('a.com', ['c:AMB'], r.token);
  t('M4: un segundo intento no suelta el reclamo de una carga dudosa', r.ok && shared.cs.transfers.rows.length === 1);
  [a, b] = pair('block'); await a.ledger.claim('a.com', a.ledger.transferKeys(mk('m1')), {}); b.mov.rows.push(mk('m1', { matchedUserId: 'u1' }));
  r = await b.call(D, { userId: 'u1', amount: 5000 }); const r5 = await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true });
  t('M5: forzada ⇒ carga pero NO consume la transferencia que tiene la otra app', r.code === 409 && r.j.canForce && b.paid.length === 1 && b.m('m1').matchStatus === 'pending', [r, r5, b.m('m1')]);
  t('B8: queda a la vista para poder soltarla', /^tomada \(sin terminar\)/.test(b.m('m1').chargeError));
  [a, b] = pair(); await a.ledger.claim('a.com', a.ledger.transferKeys(mk('m1')), {}); await b.load(mk('m1'), null); await b.F._sharedSyncTick();
  t('M6: la carga hecha queda a nombre de quien la cargó, con alerta', shared.cs.transfers.rows.every((x) => x.app === 'b.com' && x.state === 'charged') && b.m('m1').sharedSync === 'conflict' && b.tg.length === 1);
  [a, b] = pair('block'); await a.F._sharedClaim(mk('x1'), a.user.rows[0], 'x'); a.cfgDown = true; b.F._sharedSyncTick && await b.ledger.markCharged('b.com', ['m:hgcash:x2'], {}); r = await a.F._sharedClaim(mk('x2', { coelsaCode: null }), a.user.rows[0], 'x');
  t('B5: si falla la lectura del modo, "frenar" no baja a "aviso"', r.go === false && r.mode === 'block');
  a.cfgDown = false; a.cfg.sharedledgerpeople = { done: true }; await a.onFlags({ changed: ['sharedLedger'], after: { sharedLedger: true } }); t('B2: al volver a prenderla relee el historial', !a.cfg.sharedledgerpeople.done);
  shared.collection('apps').rows.push({ _id: 'vieja.com', at: new Date(0) }, { _id: 'viva.com', at: new Date() }); t('solo se saca una app sin señal', (await a.ledger.removeApp('viva.com')).removed === 0 && (await a.ledger.removeApp('vieja.com')).removed === 1);

  // ── #251b (auditoría de la réplica) ──
  const cz = 'XJ8G7V957G41YMXDNEMPYR', notesOf = (w, re) => w.notes.filter((n) => re.test(n)).length, rowsOf = () => ((shared.cs.transfers || {}).rows || []);
  const two = () => [mk('m1', { matchedUserId: 'u1', coelsaCode: 'A'.repeat(20) + '1', createdAt: new Date() }), mk('m2', { matchedUserId: 'u1', coelsaCode: 'A'.repeat(20) + '2', createdAt: new Date(Date.now() - 60000) })];
  // C1
  [a, b] = pair('block'); await a.ledger.claim('a.com', a.ledger.transferKeys(two()[0]), {}); b.mov.rows.push(...two()); await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true }); await tick();
  t('C1: forzada con otra igual LIBRE ⇒ usa la segunda y la reclama', b.paid.length === 1 && b.m('m1').matchStatus === 'pending' && b.m('m2').matchStatus === 'manual_charged' && rowsOf().filter((x) => x.app === 'b.com').length === 2, [b.mov.rows, rowsOf()]);
  [a, b] = pair('block'); for (const m of two()) await a.ledger.markCharged('a.com', a.ledger.transferKeys(m), {}); b.mov.rows.push(...two()); await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true }); await tick();
  t('C1: forzada con las DOS en otra app ⇒ no consume ninguna y deja nota de las dos', b.paid.length === 1 && ['m1', 'm2'].every((x) => b.m(x).matchStatus === 'duplicate') && notesOf(b, /YA SE CARGÓ/) === 2, b.mov.rows);
  [a, b] = pair('block'); for (const m of two()) await a.ledger.claim('a.com', a.ledger.transferKeys(m), {}); b.mov.rows.push(...two()); await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true }); await tick();
  t('C1: forzada con las DOS solo tomadas ⇒ carga una vez, no consume ninguna y siguen a la vista', b.paid.length === 1 && b.notes.filter((n) => /la está cargando/.test(n)).length === 2 && ['m1', 'm2'].every((x) => b.m(x).matchStatus === 'pending' && /^tomada/.test(b.m(x).chargeError)), [b.notes, b.mov.rows]);
  // C2
  [a, b] = pair('block'); a.comp.rows.push({ ...comp, coelsaCode: cz }); await a.call(D, { userId: 'u1', amount: 5000 }); await tick(); r = await b.load(mk('m1'), null);
  t('C2: a mano ANTES del aviso del banco ⇒ la otra app ya no la carga', a.paid.length === 1 && b.paid.length === 0 && r.reason === 'shared_taken', [a.notes, r]);
  r = await a.load(mk('m1'), null); t('C2: …y en la misma app el registro no la frena', r.reason !== 'shared_taken', r);
  for (const [n, body, comps] of [['forzada ("es otra")', { sharedForce: true }, [{ ...comp, coelsaCode: cz }]], ['con dos comprobantes iguales', {}, [{ ...comp, coelsaCode: cz }, { ...comp, id: 'c2', coelsaCode: 'B' + cz.slice(1) }]], ['con el monto sin leer', {}, [{ ...comp, amount: null, coelsaCode: cz }]]]) {
    [a, b] = pair('block'); a.comp.rows.push(...comps); await a.call(D, { userId: 'u1', amount: 5000, ...body }); await tick(); t('C2: ' + n + ' no anota ninguna', a.paid.length === 1 && !rowsOf().length, rowsOf()); }
  [a, b] = pair(); await a.load(mk('m1'), null); await a.F._sharedSyncTick(); b.comp.rows.push({ ...comp, coelsaCode: cz }); await b.call(D, { userId: 'u1', amount: 5000 }); await tick();
  t('C2: si otra app ya la cargó (modo aviso) ⇒ alerta de carga doble', b.paid.length === 1 && b.tg.length === 1 && notesOf(b, /POSIBLE CARGA DOBLE/) === 1, b.notes);
  // C3
  const shd = () => mk('m1', { matchedUserId: 'u1', matchStatus: 'shadow_matched', createdAt: new Date() });
  [a, b] = pair('block'); a.mov.rows.push(shd()); await a.call(D, { userId: 'u1', amount: 5000 }); await tick(); r = await b.load(mk('m1'), null);
  t('C3: banco en sombra: la carga a mano queda registrada y vinculada', a.m('m1').matchStatus === 'manual_charged' && r.reason === 'shared_taken' && b.paid.length === 0, a.mov.rows);
  [a, b] = pair('block'); a.flags.sharedLedger = false; a.mov.rows.push(shd()); await a.call(D, { userId: 'u1', amount: 5000 }); await tick(); t('C3: …con el registro apagado no la toca', a.paid.length === 1 && a.m('m1').matchStatus === 'shadow_matched');
  [a, b] = pair('block'); a.mov.rows.push({ ...shd(), createdAt: new Date(Date.now() - 25 * 3600000) }); await a.call(D, { userId: 'u1', amount: 5000 }); await tick(); t('C3: …ni una de más de 24 h', a.paid.length === 1 && a.m('m1').matchStatus === 'shadow_matched');
  // C4
  [a, b] = pair('block'); for (let z = 0; z < 250; z++) a.mov.rows.push(mk('v' + z, { coelsaCode: null, matchStatus: 'auto_charged', createdAt: new Date(Date.now() - 7200000), chargedAt: new Date(Date.now() - 7200000) })); a.mov.rows.push(mk('nueva', { coelsaCode: null, matchStatus: 'auto_charged', createdAt: new Date(), chargedAt: new Date() })); await a.F._sharedSyncTick();
  t('C4: con atraso se anota primero lo más nuevo', a.m('nueva').sharedSync === 'ok');
  // C5: la automática de la MISMA app toma la candidata mientras la carga a mano espera a la plataforma, y la manual sale rechazada
  for (const [n, plat] of [['rechazada', async () => RECHAZO], ['que falla antes de la plataforma', null]]) {
    [a, b] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); const W = a; let go; const gate = new Promise((z) => { go = z; }); let soltó = 0; const rel0 = W.ledger.release; W.ledger.release = (...z) => { soltó++; return rel0(...z); };
    W.plat = async (u) => (u === 'juan1' && W.refs[W.refs.length - 1].startsWith('vip-dep-') ? (await gate, plat ? plat() : null) : { success: true, data: {} });
    if (!plat) W.env.claimAutoPromoPercent = async (u, who) => { if (who === 'cajero' && !W.seen) { W.seen = 1; await gate; throw new Error('base'); } return {}; };
    const pm = W.call(D, { userId: 'u1', amount: 5000 }); await tick(); const ra = await W.load(mk('m1', { matchedUserId: 'u1' }), null); go(); await pm; await tick(); r = await b.load(mk('m1'), null);
    t('C5: manual ' + n + ' mientras la automática paga esa misma ⇒ no se suelta', ra.ok && W.paid.length === 1 && r.reason === 'shared_taken' && b.paid.length === 0 && soltó === 0, [ra, r, soltó, rowsOf()]); }
  [a, b] = pair('block'); a.plat = async () => RECHAZO; a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); await a.call(D, { userId: 'u1', amount: 5000 }); t('C5: si nadie la tocó, sí se suelta', !rowsOf().length && a.m('m1').matchStatus === 'pending');
  { [a, b] = pair('block'); a.plat = async () => RECHAZO; a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); const rel = a.ledger.release; a.ledger.release = async (...z) => { a.m('m1').matchStatus = 'claiming'; return rel(...z); }; await a.call(D, { userId: 'u1', amount: 5000 }); t('C5: si la toman justo al soltar, se vuelve a reclamar', rowsOf().length === 2 && rowsOf().every((x) => x.app === 'a.com'), rowsOf()); }
  // C6
  [a, b] = pair('block'); await a.ledger.markCharged('a.com', ['m:hgcash:m1'], { username: 'ana' }); b.mov.rows.push(mk('m1', { matchedUserId: 'u1', chargeAttempts: 1, chargeError: 'algo raro' })); await b.F._sharedSyncTick();
  t('C6: el ciclo no cierra una con un intento propio sin resolver', b.m('m1').matchStatus === 'pending' && b.m('m1').sharedTakenBy === 'a.com', b.m('m1'));
  t('C6: …y la consulta del ciclo trae chargeAttempts', /select\('movementId provider coelsaCode matchStatus chargeError chargeAttempts /.test(srv));
  await b.F._sharedSyncTick(); t('#251c: el ciclo avisa UNA vez la posible carga doble (chat + Telegram)', notesOf(b, /POSIBLE CARGA DOBLE/) === 1 && b.tg.length === 1 && /SIN CONFIRMAR/.test(b.tg[0]), [b.notes, b.tg]);
  { const [x, y] = pair(); await x.ledger.markCharged('a.com', ['m:hgcash:m1'], {}); y.mov.rows.push(mk('m1', { chargeAttempts: 1, matchStatus: 'no_match' })); await y.F._sharedSyncTick(); t('#251c: …sin cliente vinculado sale por Telegram', y.tg.length === 1 && notesOf(y, /POSIBLE/) === 0, y.tg); }
  { const [x] = pair('block'); x.mov.rows.push(mk('m1', { matchedUserId: 'u1', createdAt: new Date(Date.now() - 60000) })); x.plat = async () => { x.mov.rows.push(mk('m2', { coelsaCode: 'A'.repeat(20) + '2', matchedUserId: 'u1', createdAt: new Date() })); return { success: true, data: {} }; };
    await x.call(D, { userId: 'u1', amount: 5000 }); await new Promise((z) => setTimeout(z, 30)); t('#251c: si entra otra igual mientras se paga, se consume la RECLAMADA', x.paid.length === 1 && x.m('m1').matchStatus === 'manual_charged' && x.m('m2').matchStatus === 'pending', x.mov.rows); }
  r = await b.call(D, { userId: 'u1', amount: 5000 }); t('C6: a mano ⇒ 409 que avisa la duda, sin cerrarla', r.code === 409 && r.j.canForce && /SIN CONFIRMAR/.test(r.j.error) && b.m('m1').matchStatus === 'pending' && b.paid.length === 0, [r, b.m('m1')]);
  r = await b.call(D, { userId: 'u1', amount: 5000, sharedForce: true }); t('C6: forzada ⇒ carga y la cierra conservando la duda, con nota', b.paid.length === 1 && b.m('m1').matchStatus === 'duplicate' && /ya cargada en a\.com.*SIN CONFIRMAR/.test(b.m('m1').chargeError) && notesOf(b, /POSIBLE CARGA DOBLE/) === 1, [r, b.m('m1')]);
  r = await b.call(D, { userId: 'u1', amount: 5000 }); t('C6: …y no repite el 409 para siempre', r.code === 200, r);
  [a, b] = pair('block'); await a.ledger.markCharged('a.com', ['m:hgcash:m1'], {}); b.comp.rows.push({ ...comp }); b.mov.rows.push(mk('m1', { chargeAttempts: 1 })); r = await b.load(b.m('m1'), b.comp.rows[0]);
  t('C6: la automática tampoco la cierra callada (a revisión, con nota)', r.reason === 'shared_taken' && b.m('m1').matchStatus === 'needs_review' && /SIN CONFIRMAR/.test(b.m('m1').chargeError) && notesOf(b, /POSIBLE CARGA DOBLE/) === 1 && b.charge.rows.length === 0, b.m('m1'));
  r = await b.load(b.m('m1'), null); t('C6: …y al asignarla una persona queda cerrada con la duda escrita', r.reason === 'shared_taken' && b.m('m1').matchStatus === 'duplicate' && /SIN CONFIRMAR/.test(b.m('m1').chargeError) && b.paid.length === 0, b.m('m1'));
  // C7
  for (const [n, body, plat] of [['elegida', { movementId: 'm1' }, async () => CORTE], ['sin elegir', {}, async () => CORTE], ['elegida, con excepción', { movementId: 'm1' }, async () => { throw new Error('corte'); }]]) {
    [a, b] = pair('block'); sharedDown = true; a.plat = plat; a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); await a.call(D, { userId: 'u1', amount: 5000, ...body }); await tick(); const txt = a.m('m1').chargeError;
    sharedDown = false; a.ledger._reset(async () => shared); await b.ledger.markCharged('b.com', ['m:hgcash:m1'], {}); await a.F._sharedSyncTick();
    t('C7: dudosa con la base caída (' + n + ') ⇒ SIN CONFIRMAR y el ciclo no la cierra', txt === 'SIN CONFIRMAR: verificar en la plataforma' && a.m('m1').matchStatus === 'pending' && a.m('m1').sharedTakenBy === 'b.com', a.m('m1')); }
  [a, b] = pair('block'); b.cfg.sharedLedger = { mode: 'warn' }; a.plat = async () => CORTE; a.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); await a.call(D, { userId: 'u1', amount: 5000 }); await b.load(mk('m1'), null); await b.F._sharedSyncTick(); a.plat = async () => ({ success: true, data: {} }); r = await a.call(D, { userId: 'u1', amount: 5000 });
  t('C7: dudosa CON reclamo y otra app (en aviso) la cargó ⇒ 409 con la duda, no se cierra callada', r.code === 409 && /SIN CONFIRMAR/.test(r.j.error) && a.m('m1').matchStatus === 'pending', [r, a.m('m1')]);
  [a] = pair('block'); sharedDown = true; a.plat = async () => RECHAZO; a.mov.rows.push(mk('m1')); await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); t('C7: rechazada con la base caída ⇒ sin esa marca', a.m('m1').matchStatus === 'pending' && !a.m('m1').chargeError); sharedDown = false;
  [a] = pair('block'); a.flags.sharedLedger = false; a.plat = async () => CORTE; a.mov.rows.push(mk('m1')); await a.call(D, { userId: 'u1', amount: 5000, movementId: 'm1' }); t('C7: apagado no escribe nada', a.m('m1').matchStatus === 'pending' && !('chargeError' in a.m('m1')));
  // C8
  for (const [was, want] of [['tomada (sin terminar) en b.com', null], ['tomada (sin terminar) en b.com · intento de acá SIN CONFIRMAR: verificar en la plataforma', 'SIN CONFIRMAR: verificar en la plataforma'], ['posible duplicado', 'posible duplicado']]) {
    [a] = pair('block'); a.mov.rows.push(mk('m1', { matchedUserId: 'u1', chargeError: was })); await a.call(D, { userId: 'u1', amount: 5000 }); await tick(); t('C8: carga a mano correcta con "' + was.slice(0, 40) + '" ⇒ ' + want, a.m('m1').matchStatus === 'manual_charged' && a.m('m1').chargeError === want, a.m('m1')); }
  const RL = 'POST /api/admin/shared-ledger/release';
  { const [x] = pair('block'); x.comp.rows.push({ ...comp, coelsaCode: cz }, { ...comp, id: 'c2', coelsaCode: cz }); await x.call(D, { userId: 'u1', amount: 5000 }); await new Promise((z) => setTimeout(z, 30));
    t('el MISMO comprobante dos veces cuenta como uno y se anota', x.paid.length === 1 && shared.cs.transfers.rows.length === 1 && shared.cs.transfers.rows[0].state === 'charged', shared.cs.transfers);
    const [y] = pair('block'); y.mov.rows.push(mk('m1', { matchedUserId: 'u1' })); await y.ledger.claim('a.com', y.ledger.transferKeys(mk('m1')), {}); shared.cs.transfers.rows.forEach((z) => { z.at = new Date(0); }); const q = await y.call(RL, { movementId: 'm1' });
    t('"Soltar" no borra un reclamo de esta misma app', q.j.released === 0 && shared.cs.transfers.rows.length === 2, q); }
  [a, b] = pair('block'); b.mov.rows.push(mk('m1', { chargeError: 'tomada (sin terminar) en a.com' })); r = await b.call(RL, { movementId: 'm1' }); t('C8: Soltar sin reclamo ⇒ limpia el texto y lo dice', r.j.released === 0 && r.j.gone === true && b.m('m1').chargeError === null, r);
  b.m('m1').chargeError = 'tomada (sin terminar) en a.com'; await a.ledger.claim('a.com', ['m:hgcash:m1'], {}); r = await b.call(RL, { movementId: 'm1' }); t('C8: …reciente ⇒ ni suelta ni limpia', r.j.released === 0 && r.j.gone === false && r.j.charged === false && /^tomada/.test(b.m('m1').chargeError), r);
  await a.ledger.markCharged('a.com', ['m:hgcash:m1'], {}); r = await b.call(RL, { movementId: 'm1' }); t('C8: …ya cargada ⇒ lo dice', r.j.charged === true && r.j.gone === false, r);
  { const adm = fs.readFileSync(path.join(root, 'public/adminprivado2026/admin.js'), 'utf8'); t('C8: panel: el botón de forzar no dice "2 transferencias" si el motivo es la base caída, y Soltar distingue los casos', /j\.reason === 'shared_unavailable' \? '⚠️ Forzar \(ya lo verifiqué\)'/.test(adm) && /j\.gone \?/.test(adm) && /j\.charged \?/.test(adm)); }

  // ── panel ──
  [a, b] = pair(); for (const rt of ['POST /api/admin/shared-ledger', 'GET /api/admin/shared-ledger', 'POST /api/admin/shared-ledger/release', 'POST /api/admin/shared-ledger/remove-app']) { r = await a.call(rt, { mode: 'block' }, 'depositor'); t('solo el admin general: ' + rt, r.code === 403); }
  r = await a.call('POST /api/admin/shared-ledger', { mode: 'block' }); const g = await a.call('GET /api/admin/shared-ledger'); t('el admin general cambia el modo y ve el estado (sin la dirección de la base)', r.code === 200 && g.j.mode === 'block' && g.j.app === 'a.com' && g.j.connected && !/CLAVE|mongodb/.test(JSON.stringify(g.j)), [r, g]);
  a.cfgDown = true; r = await a.F._sharedClaim(mk('zz'), a.user.rows[0], 'x'); t('con la base propia caída la función no se apaga sola (`isOn` contesta apagado)', r.mode === 'block', r);
  a.cfgDown = false; a.flags.sharedLedger = false; r = await a.F._sharedClaim(mk('zz'), a.user.rows[0], 'x'); t('…y apagada a mano, se apaga', r.mode === 'off' && r.go);
  [a] = pair(); sharedDown = true; r = await a.call('POST /api/admin/shared-ledger', { mode: 'block' }); t('no deja pasar a FRENAR sin conexión', r.code === 400 && !/CLAVE/.test(r.j.error)); sharedDown = false;
  { // 👥 lista de quiénes repiten comprobante (solo lectura)
    const [x, y] = pair('block'), hoy = (u, i, c) => ({ imageHash: i, userId: u, username: u, amount: c }), rep = async (z) => { const q = await z.call('GET /api/admin/shared-ledger/repeats'); return q.j || q.body || q.json; };
    let l = await rep(x); t('lista de repetidos: vacía si no hay', l && l.total === 0, l);
    await x.F._sharedReceiptCheck(hoy('ana', 'r1', 1000)); await x.F._sharedReceiptCheck(hoy('leo', 'r3', 50)); await y.F._sharedReceiptCheck(hoy('anab', 'r1', 1000)); await x.F._sharedReceiptCheck(hoy('ana', 'r2', 500)); await y.F._sharedReceiptCheck(hoy('anab', 'r2', 500)); await y.F._sharedReceiptCheck(hoy('otro', 'r9', 9));
    await new Promise((r) => setTimeout(r, 20)); l = await rep(y); const g = l.people[0];
    t('lista de repetidos: una persona, 2 cuentas, 2 veces, $1.500; quien no repitió no aparece', l.total === 1 && g.accounts.length === 2 && g.times === 2 && g.amount === 1500 && g.cases.every((c) => c.first.username === 'ana' && c.then.username === 'anab'), l);
    const [m, n] = pair('block'), cz8 = 'JMQKYZ9QGRLPG61VNV50P3', cc = (u) => ({ ...hoy(u, 'q' + u, 1000), coelsaCode: cz8, coelsaId: cz8 }), w20 = () => new Promise((r) => setTimeout(r, 20));
    await m.ledger.receipt('c.com', ['c:' + cz8], { username: 'ana' }); await Promise.all([m.F._sharedReceiptCheck(cc('anam')), m.F._sharedReceiptCheck(cc('anam'))]); await n.F._sharedReceiptCheck(cc('anan')); await w20(); l = await rep(m);
    t('lista de repetidos: el mismo comprobante en 3 apps y leído dos veces cuenta UNO, $1.000, 2 casos', l.total === 1 && l.people[0].accounts.length === 3 && l.people[0].times === 1 && l.people[0].amount === 1000 && l.people[0].cases.length === 2 && l.people[0].cases.every((c) => c.sent), l);
    for (const [via, total] of [['manual', 1], ['devolución', 0]]) { const [k, q] = pair('block'); await k.ledger.markCharged('a.com', ['c:' + cz8], { username: 'ana', via }); await q.F._sharedReceiptCheck(cc('otro')); await w20(); l = await rep(q);
      t(`lista de repetidos: allá solo está la transferencia (${via}) ⇒ ${total ? 'no dice que lo mandaron dos veces' : 'no aparece'}`, l.total === total && (!total || l.people[0].cases[0].sent === false), l); }
    x.flags ? (x.flags.sharedLedger = false) : (x.cfg.features.sharedLedger = false); t('lista de repetidos: apagado ⇒ 404', (await x.call('GET /api/admin/shared-ledger/repeats')).code === 404);
  }
  for (const [st, re] of [['charged', /YA SE CARGÓ en a\.com \(@ana\)/], ['claimed', /está tomada \(sin terminar\) en a\.com/]]) { // el comprobante llegó a la otra app ANTES de prender el registro: allá no quedó anotado, la transferencia sí
    const [x, y] = pair('block'), cz9 = 'D4RO172VPXOW8MKD2KJ3QE'; if (st === 'charged') await x.ledger.markCharged('a.com', ['c:' + cz9], { username: 'ana' }); else await x.ledger.claim('a.com', ['c:' + cz9], { username: 'ana' });
    await y.F._sharedReceiptCheck({ imageHash: 'zz', coelsaCode: cz9, userId: 'u2', username: 'otro2', amount: 7700 }); t(`comprobante de una transferencia que otra app tiene (${st}) ⇒ avisa al llegar`, y.notes.filter((n) => re.test(n)).length === 1 && y.notes.length === 1, y.notes); }
  console.log(`\n${ok} OK, ${fail} fallas`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
