/**
 * #242 Bono general de carga (réplica #267/#268/#270/#270b de BUFFALOGIROX) — test en frío (sin DB ni API).
 * Recorta de server.js las funciones del bono general y las corre en un `vm` con dobles (usuario, config, plataforma):
 *   - fecha de fin (hora argentina) y cálculo del bono (tope + % del resto);
 *   - getGeneralDepositBonusConfig (activo / vencido / sin fecha / valores fuera de rango);
 *   - _pendingBonusFor: "va el mayor" contra pendientes y lote, saldo máximo, límites de bono de la plataforma, rollover propio;
 *   - _settlePendingBonuses: con el general no se consume ningún otro pendiente;
 * y verifica que los candados en los llamadores (carga manual y carga automática del banco) sigan en el código.
 * Uso: node scripts/test-general-bonus.js
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
function cut(name) {
  const re = new RegExp('(?:^|\\n)(?:async )?function ' + name.replace(/\$/g, '\\$') + '\\(');
  const mm = re.exec(src);
  if (!mm) throw new Error('no encontré ' + name);
  const i = src.indexOf('function ' + name + '(', mm.index);
  const start = src.lastIndexOf('\n', i) + 1;
  // saltear la lista de parámetros (puede traer {…} por defecto)
  let k = src.indexOf('(', i), p = 0;
  for (; k < src.length; k++) { if (src[k] === '(') p++; else if (src[k] === ')') { p--; if (!p) break; } }
  let d = 0;
  for (let j = src.indexOf('{', k); j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}') { d--; if (!d) return src.slice(start, j + 1); } }
  throw new Error('sin cierre: ' + name);
}
function constLine(name) {
  const m = new RegExp('^const ' + name + ' = .*;', 'm').exec(src);
  if (!m) throw new Error('no encontré const ' + name);
  return m[0];
}
let ok = 0, bad = 0;
const t = (name, cond) => { if (cond) ok++; else { bad++; console.log('✗ ' + name); } };

(async () => {
  // ---------- 1) Fecha de fin y cálculo (funciones puras) ----------
  const ctx = { INSTALL_BONUS_RULE_DEFAULT: { pct: 100, capArs: 5000, excessPct: 20 } };
  vm.createContext(ctx);
  vm.runInContext(cut('_generalBonusUntilMs') + '\n' + cut('computeInstallBonus'), ctx);
  const until = ctx._generalBonusUntilMs, bonus = ctx.computeInstallBonus;
  t('fin del día 30-nov en hora argentina', until('2026-11-30') === Date.UTC(2026, 11, 1, 3, 0, 0) - 1);
  t('el último minuto del día todavía vale', new Date('2026-12-01T02:59:00Z').getTime() < until('2026-11-30'));
  t('pasada la medianoche argentina ya no vale', new Date('2026-12-01T03:00:00Z').getTime() > until('2026-11-30'));
  t('31 de noviembre no existe', until('2026-11-31') === null);
  t('30 de febrero no existe', until('2026-02-30') === null);
  t('29 de febrero de un año bisiesto existe', until('2028-02-29') === Date.UTC(2028, 2, 1, 3, 0, 0) - 1);
  t('mes 13 no existe', until('2026-13-01') === null);
  t('texto roto', until('30/11/2026') === null && until('') === null && until(null) === null && until('2026-1-5') === null);
  t('31 de diciembre vale (cambio de año)', until('2026-12-31') === Date.UTC(2027, 0, 1, 3, 0, 0) - 1);
  t('20% sin tope', bonus(10000, { pct: 20, capArs: 0, excessPct: 0 }) === 2000);
  t('20% hasta 50.000 y 5% del resto', bonus(100000, { pct: 20, capArs: 50000, excessPct: 5 }) === 12500);
  t('con tope y resto en 0 el bono se frena en el tope', bonus(100000, { pct: 20, capArs: 50000, excessPct: 0 }) === 10000);
  t('carga menor al tope', bonus(1000, { pct: 20, capArs: 50000, excessPct: 5 }) === 200);
  t('redondea para abajo', bonus(1234, { pct: 15, capArs: 0, excessPct: 0 }) === 185);
  t('carga 0 o inválida no da bono', bonus(0, { pct: 20, capArs: 0, excessPct: 0 }) === 0 && bonus('x', { pct: 20, capArs: 0, excessPct: 0 }) === 0);

  // ---------- 2) getGeneralDepositBonusConfig ----------
  const cfgCtx = { console, Date, Math, Number, String, getConfig: async () => cfgCtx._raw, _raw: null };
  vm.createContext(cfgCtx);
  vm.runInContext(constLine('GENERAL_DEPOSIT_BONUS_DEFAULT').replace(/^const /, 'var ') + '\n' + cut('_generalBonusUntilMs') + '\n' + cut('getGeneralDepositBonusConfig'), cfgCtx);
  const ymd = (ms) => new Date(ms - 3 * 3600 * 1000).toISOString().slice(0, 10); // día argentino
  const tomorrow = ymd(Date.now() + 24 * 3600 * 1000), yesterday = ymd(Date.now() - 24 * 3600 * 1000);
  cfgCtx._raw = null;
  let c = await cfgCtx.getGeneralDepositBonusConfig();
  t('sin config: APAGADO', c.enabled === false && c.active === false && c.maxBalanceArs === 0 && c.rolloverX === null);
  cfgCtx._raw = { enabled: true, pct: 20, untilDate: tomorrow };
  c = await cfgCtx.getGeneralDepositBonusConfig();
  t('prendido y con fecha futura: activo', c.active === true && c.pct === 20);
  cfgCtx._raw = { enabled: true, pct: 20, untilDate: yesterday };
  c = await cfgCtx.getGeneralDepositBonusConfig();
  t('fecha vencida: se apaga solo', c.active === false && c.enabled === true);
  cfgCtx._raw = { enabled: true, pct: 20, untilDate: null };
  c = await cfgCtx.getGeneralDepositBonusConfig();
  t('sin fecha de fin no está activo', c.active === false);
  cfgCtx._raw = { enabled: true, pct: 999, capArs: -5, excessPct: 'x', untilDate: tomorrow, rolloverX: 99, maxBalanceArs: 500 };
  c = await cfgCtx.getGeneralDepositBonusConfig();
  t('valores fuera de rango vuelven al default', c.pct === 20 && c.capArs === 0 && c.excessPct === 0 && c.rolloverX === null && c.maxBalanceArs === 500);
  cfgCtx._raw = { enabled: true, pct: 20, untilDate: tomorrow, rolloverX: '' };
  c = await cfgCtx.getGeneralDepositBonusConfig();
  t('rollover vacío = el general (null)', c.rolloverX === null);
  cfgCtx._raw = { enabled: true, pct: 20, untilDate: tomorrow, rolloverX: 0 };
  c = await cfgCtx.getGeneralDepositBonusConfig();
  t('rollover 0 se respeta (no es "vacío")', c.rolloverX === 0);

  // ---------- 3) _pendingBonusFor (comportamiento, con dobles) ----------
  const notes = [];
  const pctx = {
    console, Date, Math, Number, String, Array, Promise, setTimeout, Infinity,
    logger: { info() {}, warn() {}, error() {} },
    DAILY_PCT_TTL_MS: 24 * 3600 * 1000,
    INSTALL_BONUS_RULE_DEFAULT: { pct: 100, capArs: 5000, excessPct: 20 },
    _expireDailyRoulettePct: async () => {},
    _fresh: {},
    User: { findOne: () => ({ select: () => ({ lean: async () => pctx._fresh }) }) },
    _publisherFirstBonusRuleFor: async () => pctx._pubRule || null,
    getInstallBonusConfig: async () => ({ enabled: true, pct: 100, capArs: 5000, excessPct: 20 }),
    _gb: null,
    getGeneralDepositBonusConfig: async () => pctx._gb,
    _lote: 0,
    _peekAutoPromoAmount: async () => pctx._lote,
    _pc: { success: true, config: { bonus: { multipliers: [0, 2, 3, 5], fixed_min: 0, fixed_max: 0 } } },
    _bal: { success: true, balance: 0 },
    _balDelayMs: 0,
    girox: {
      getPlatformConfig: async () => pctx._pc,
      getUserBalance: (u, o) => new Promise((r) => setTimeout(() => { pctx._balOpts = o; r(pctx._bal); }, pctx._balDelayMs))
    },
    _emitAdminOnlyChatNote: async (id, u, txt) => { notes.push(txt); }
  };
  vm.createContext(pctx);
  vm.runInContext([constLine('GENERAL_BONUS_BALANCE_TIMEOUT_MS').replace(/^const /, 'var '), cut('computeInstallBonus'), cut('installBonusRuleText'), cut('_pendingBonusFor')].join('\n'), pctx);
  const user = { id: 'u1', username: 'cli1' };
  const gbOn = (o) => Object.assign({ active: true, enabled: true, pct: 20, capArs: 0, excessPct: 0, rolloverX: null, maxBalanceArs: 0 }, o || {});
  const reset = () => { pctx._fresh = { id: 'u1', username: 'cli1' }; pctx._pubRule = null; pctx._lote = 0; pctx._gb = gbOn(); pctx._bal = { success: true, balance: 0 }; pctx._balDelayMs = 0;
    pctx._pc = { success: true, config: { bonus: { multipliers: [0, 2, 3, 5], fixed_min: 0, fixed_max: 0 } } }; };
  let o;
  reset(); pctx._gb = { active: false };
  o = await pctx._pendingBonusFor(user, 10000);
  t('general apagado: nada', o.total === 0 && !o.generalOnly);
  reset();
  o = await pctx._pendingBonusFor(user, 10000);
  t('sin otros bonos: va el general (20% de $10.000 = $2.000)', o.total === 2000 && o.generalOnly === true && o.parts.length === 1 && o.parts[0].kind === 'general' && o.mult === null);
  reset(); pctx._fresh.dailyRoulettePendingPct = 10; pctx._fresh.dailyRoulettePendingAt = new Date();
  o = await pctx._pendingBonusFor(user, 10000);
  t('ruleta 10% < general 20%: va el general y reemplaza', o.total === 2000 && o.generalOnly && o.parts.length === 1);
  reset(); pctx._fresh.firstChargeBonusStatus = 'pending';
  o = await pctx._pendingBonusFor(user, 10000);
  t('instalar app ($6.000) > general ($2.000): queda el pendiente', o.total === 6000 && !o.generalOnly && o.parts[0].kind === 'install');
  reset(); pctx._fresh.dailyRoulettePendingPct = 20; pctx._fresh.dailyRoulettePendingAt = new Date();
  o = await pctx._pendingBonusFor(user, 10000);
  t('empate ruleta 20% = general 20%: queda lo de antes', o.total === 2000 && !o.generalOnly && o.parts[0].kind === 'roulette');
  reset(); pctx._lote = 3000;
  o = await pctx._pendingBonusFor(user, 10000);
  t('lote vigente mayor que el general: el general no entra (va el lote en la carga)', o.total === 0 && !o.generalOnly);
  reset(); pctx._lote = 1000;
  o = await pctx._pendingBonusFor(user, 10000);
  t('lote vigente menor: va el general', o.total === 2000 && o.generalOnly);
  // #242b (B): carga manual con bono tipeado por el cajero ⇒ el lote no se reserva ⇒ no compite contra el general.
  // Escenario de la auditoría: carga $10.000, general 20%, lote 25%, cajero $500 ⇒ va el general ($2.000), no solo los $500.
  reset(); pctx._lote = 2500;
  o = await pctx._pendingBonusFor(user, 10000, { loteEligible: false });
  t('#242b lote NO reservable (cajero tipeó bono): no compite, va el general', o.total === 2000 && o.generalOnly);
  reset(); pctx._lote = 2500;
  o = await pctx._pendingBonusFor(user, 10000, { loteEligible: true });
  t('#242b lote reservable y mayor: sigue ganando el lote', o.total === 0 && !o.generalOnly);
  reset(); pctx._gb = gbOn({ rolloverX: 3 });
  o = await pctx._pendingBonusFor(user, 10000);
  t('rollover propio permitido por la plataforma: mult = 3', o.mult === 3);
  reset(); pctx._gb = gbOn({ rolloverX: 7 });
  o = await pctx._pendingBonusFor(user, 10000);
  t('rollover propio NO permitido: sale con el general (mult null)', o.generalOnly && o.mult === null);
  reset(); pctx._gb = gbOn({ rolloverX: 3 }); pctx._pc = { success: false };
  o = await pctx._pendingBonusFor(user, 10000);
  t('config de la plataforma caída: bono general con el rollover general', o.generalOnly && o.total === 2000 && o.mult === null);
  reset(); pctx._pc.config.bonus.fixed_min = 5000;
  o = await pctx._pendingBonusFor(user, 10000);
  t('debajo del mínimo de bono de la plataforma: sin general + aviso', o.total === 0 && !o.generalOnly && /menor al mínimo/.test(o.generalRangeNote || ''));
  reset(); pctx._pc.config.bonus.fixed_min = 5000; pctx._fresh.firstChargeBonusStatus = 'pending';
  o = await pctx._pendingBonusFor(user, 10000);
  t('debajo del mínimo pero el pendiente ya era mayor: sin aviso', o.total === 6000 && !o.generalRangeNote);
  reset(); pctx._pc.config.bonus.fixed_max = 1500;
  o = await pctx._pendingBonusFor(user, 10000);
  t('arriba del máximo: se recorta al máximo + aviso', o.total === 1500 && o.generalOnly && o.parts[0].amount === 1500 && /como máximo/.test(o.generalRangeNote || ''));
  reset(); pctx._pc.config.bonus.fixed_max = 1500; pctx._fresh.dailyRoulettePendingPct = 18; pctx._fresh.dailyRoulettePendingAt = new Date();
  o = await pctx._pendingBonusFor(user, 10000);
  t('recortado queda por debajo del pendiente: va el pendiente y sin aviso de recorte', o.total === 1800 && !o.generalOnly && !o.generalRangeNote);
  reset(); pctx._gb = gbOn({ maxBalanceArs: 500 }); pctx._bal = { success: true, balance: 800 };
  o = await pctx._pendingBonusFor(user, 10000);
  t('saldo ≥ tope de saldo: sin general + aviso', o.total === 0 && !o.generalOnly && /tenía \$800/.test(o.generalSkippedNote || '') && pctx._balOpts && pctx._balOpts.fresh === true);
  reset(); pctx._gb = gbOn({ maxBalanceArs: 500 }); pctx._bal = { success: true, balance: 100 };
  o = await pctx._pendingBonusFor(user, 10000);
  t('saldo menor al tope: va el general sin avisos', o.generalOnly && o.total === 2000 && !o.generalSkippedNote && !o.generalUncheckedNote);
  reset(); pctx._gb = gbOn({ maxBalanceArs: 500 }); pctx._bal = { success: false, error: 'x' };
  o = await pctx._pendingBonusFor(user, 10000);
  t('saldo ilegible: va el general SIN revisar + aviso', o.generalOnly && o.total === 2000 && o.generalUnchecked === true && /SIN revisar/.test(o.generalUncheckedNote || ''));
  reset(); pctx._gb = gbOn({ maxBalanceArs: 500 }); pctx._balDelayMs = 10000;
  const t0 = Date.now();
  o = await pctx._pendingBonusFor(user, 10000);
  const el = Date.now() - t0;
  t('plataforma lenta: no espera más de ~3 s y va el general sin revisar', el < 4500 && el >= 2900 && o.generalOnly && o.generalUnchecked === true);
  reset(); pctx._gb = gbOn({ maxBalanceArs: 500 }); pctx._bal = { success: true, balance: 800 }; pctx._fresh.dailyRoulettePendingPct = 10; pctx._fresh.dailyRoulettePendingAt = new Date();
  o = await pctx._pendingBonusFor(user, 10000);
  t('saldo alto con otro pendiente: queda el pendiente y el aviso del general', o.total === 1000 && o.parts[0].kind === 'roulette' && !!o.generalSkippedNote);
  t('_pendingBonusFor nunca escribe notas al chat (las emite el llamador con la carga acreditada)', notes.length === 0);

  // ---------- 4) _settlePendingBonuses con el general ----------
  const rec = [], consumed = [];
  const sctx = {
    console, Math, Number, Array, Object, Infinity,
    logger: { info() {}, warn() {}, error() {} },
    _recordAppliedBonusTx: async (x) => { rec.push(x); },
    _recordWagerTx: async () => {},
    _emitAdminOnlyChatNote: async () => {},
    User: { findOneAndUpdate: () => { consumed.push('user'); return { select: () => ({ lean: async () => ({ id: 'u1' }) }) }; } },
    getInstallBonusConfig: async () => ({ pct: 100, capArs: 5000, excessPct: 20 }),
    computeInstallBonus: () => 0,
    _consumeRoulettePercent: async () => { consumed.push('roulette'); return { pct: 1 }; },
    _consumeStoryBonus: async () => { consumed.push('story'); return { pct: 1 }; },
    _pubFirstShortRule: () => ''
  };
  vm.createContext(sctx);
  vm.runInContext(cut('_settlePendingBonuses'), sctx);
  const done = await sctx._settlePendingBonuses({ id: 'u1', username: 'cli1' }, 'auto-hgcash', { amount: 10000, bonus: 2000, txId: 'tx1', parts: [{ kind: 'general', pct: 20, amount: 2000 }] });
  t('settle con el general: devuelve solo "general"', Array.isArray(done) && done.length === 1 && done[0] === 'general');
  t('settle con el general: no consume instalar / ruleta / historia / publicista', consumed.length === 0);
  t('settle con el general: deja la Bonificación con su origen', rec.length === 1 && rec[0].kind === 'general_deposit' && rec[0].bonusAmount === 2000 && rec[0].adminRole === 'system');

  // ---------- 5) Candados en el código (llamadores) ----------
  const pend = cut('_pendingBonusFor'), settle = cut('_settlePendingBonuses');
  t('el general solo reemplaza si es MAYOR que lo pendiente', /g > 0 && g > out\.total/.test(pend));
  t('el bloque del general va al FINAL de _pendingBonusFor (después de historia)', pend.indexOf("kind: 'story'") < pend.indexOf('getGeneralDepositBonusConfig'));
  t('con bono general se corta antes de consumir otros pendientes', settle.indexOf("p.kind === 'general'") < settle.indexOf('_consumeRoulettePercent') && /return \['general'\];/.test(settle));
  t('el tope de espera de la revisión de saldo no pasa de 3 s', (() => { const m = /GENERAL_BONUS_BALANCE_TIMEOUT_MS = (\d+)/.exec(src); return !!m && Number(m[1]) <= 3000; })());
  t('los dos llamadores avisan cuando el bono salió sin revisar el saldo', (src.match(/generalUncheckedNote\)\.catch/g) || []).length === 2);
  t('los dos llamadores avisan los límites de la plataforma', (src.match(/generalRangeNote\)\.catch/g) || []).length === 2);
  t('los dos llamadores avisan "sin bono general por saldo"', (src.match(/generalSkippedNote\)\.catch/g) || []).length === 2);
  t('el bono general requiere fecha de fin para estar activo', /c\.active = c\.enabled === true && c\.pct > 0 && !!c\.untilMs && Date\.now\(\) < c\.untilMs/.test(src));
  const _depI = src.indexOf("app.post('/api/admin/deposit',");
  const dep = src.slice(_depI, src.indexOf('\napp.', _depI + 10));
  t('carga manual: el general no gasta la promo ni el fueguito', (dep.match(/!\(_autoBonus && _pend\.generalOnly\)/g) || []).length === 2);
  t('carga manual: bono MAYOR del cajero ⇒ va el del cajero y no se consumen pendientes', /_genYield = !!\(_pend\.generalOnly && \(parseFloat\(bonus\) \|\| 0\) > _pend\.total\)/.test(dep) && /if \(!_genYield && \(_wg \?/.test(dep));
  t('carga manual: después de evaluar el general se usa _pendUse (no _pend) para decidir el bono', !/if \(_pend\.total > 0\)/.test(dep) && /_wagerPlanFor\(user, _pendUse\.parts\)/.test(dep) && /parts: _pendUse\.parts/.test(dep));
  t('carga manual: rollover propio del general con ignoreGlobalRollover', /\(!_loteClaim && _genMult != null\) \? \{ ignoreGlobalRollover: true \}/.test(dep) && /_rolloverNoteText\(_genMult\)/.test(dep));
  const hg = cut('hgcashAutoCarga');
  t('carga del banco: rollover propio del general con ignoreGlobalRollover', /\(!_hgLote && _hgPend\.mult != null\) \? \{ ignoreGlobalRollover: true \}/.test(hg) && /_rolloverNoteText\(_hgPend\.mult\)/.test(hg));
  t('carga del banco: multicuenta no recibe el general (no se llama a _pendingBonusFor)', /if \(!_dupBank\) _hgPend = await _pendingBonusFor\(user, amount\)/.test(hg));
  t('duplicado con el MISMO bono informado ⇒ camino normal (se liquida)', /_known != null && !result\.bonusFailed && Math\.abs\(_known - _hgBonus\) < 1/.test(hg) && /_hgBonusApplied = _hgBonus; \/\/ mismo bono/.test(hg));
  t('duplicado con bono distinto o desconocido ⇒ el que informa la plataforma (o $0), nunca uno fallido', /_hgBonusApplied = \(_known != null && !result\.bonusFailed\) \? _known : 0;/.test(hg));
  t('duplicado dudoso: no se da el wager ni se consume el lote ni los pendientes', /_hgWg = null; \/\/ el promocional/.test(hg) && /if \(_hgLote && _hgDupUnsure\)/.test(hg) && hg.indexOf('if (_hgDupUnsure) {') < hg.indexOf('_settlePendingBonuses('));
  t('la carga se marca acreditada apenas la plataforma confirma', hg.indexOf('charged = true; // #242') > 0 && hg.indexOf('charged = true; // #242') < hg.indexOf('const _hgLoteCap'));
  t('el POST es solo del admin general', /app\.post\('\/api\/admin\/general-deposit-bonus'[\s\S]{0,200}req\.user\.role !== 'admin'/.test(src));
  t('el POST limita el tope', /capArs > 100000000\) return res\.status\(400\)/.test(src));
  t('las rutas del general van después de authMiddleware (TDZ)', src.indexOf("app.get('/api/admin/general-deposit-bonus'") > src.indexOf('const authMiddleware ='));
  t('"general" no es un flujo de bonusKind (nunca sale como wager)', !require(path.join(__dirname, '..', 'src', 'utils', 'bonusKind.js')).FLOWS.includes('general'));
  // ---------- #242b correcciones de la auditoría ----------
  const _postI = src.indexOf("app.post('/api/admin/general-deposit-bonus'");
  const _post = src.slice(_postI, src.indexOf('\napp.', _postI + 10));
  t('#242b (A) apagar corta ANTES de validar contra la plataforma', _post.indexOf('if (b.enabled !== true) {') > 0 && _post.indexOf('if (b.enabled !== true) {') < _post.indexOf('getPlatformConfig'));
  t('#242b (A) apagar guarda enabled:false conservando la config vigente', /enabled: false, pct: cur\.pct, capArs: cur\.capArs, excessPct: cur\.excessPct, untilDate: cur\.untilDate \|\| null, rolloverX: cur\.rolloverX, maxBalanceArs: cur\.maxBalanceArs/.test(_post));
  t('#242b (A) al prender, el rollover se valida con la lista fresca', /girox\.getPlatformConfig\(\{ force: true \}\)/.test(_post));
  t('#242b (B) carga manual: el lote solo compite si se puede reservar', /opts && opts\.loteEligible === false/.test(pend) && /_pendingBonusFor\(user, amount, \{ loteEligible: !\(parseFloat\(bonus\) > 0\) \}\)/.test(dep));
  t('#242b (B) la carga del banco no pasa loteEligible (ahí el lote sí se reserva)', /_hgPend = await _pendingBonusFor\(user, amount\);/.test(hg));
  const _hgCatch = hg.slice(hg.indexOf('carga OK pero falló paso posterior'));
  t('#242b (C) acreditada con error local: el movimiento queda acreditado con aviso (nunca needs_review / error)', /matchStatus: \{ \$in: \['claiming', 'pending'\] \} \}/.test(_hgCatch) && /matchStatus: assign \? 'manual_charged' : 'auto_charged'.*chargeError: `ACREDITADA en la plataforma/.test(_hgCatch) && !/matchStatus: 'needs_review'|matchStatus: 'error'/.test(_hgCatch.slice(0, _hgCatch.indexOf('} else {'))));
  t('#242b (C) nota interna "NO la cargues de nuevo"', /NO la cargues de nuevo/.test(_hgCatch));
  const _close = fs.readFileSync(path.join(__dirname, '..', 'src', 'services', 'bankCloseService.js'), 'utf8');
  t('#242b (C) el cierre diario marca la carga acreditada sin registro local', /!m\.transactionId && \/\^ACREDITADA en la plataforma\//.test(_close));
  t('#242b (D) duplicado dudoso con bono informado: deja la Bonificación marcada (sin filas dobles)', /kind: 'dup_reported'/.test(hg) && /reportedByPlatformDuplicate: true/.test(hg) && /Transaction\.exists\(\{ type: 'bonus', transactionId: _hgTransferId/.test(hg) && hg.indexOf("kind: 'dup_reported'") > hg.indexOf('if (_hgDupUnsure) {') && hg.indexOf("kind: 'dup_reported'") < hg.indexOf('} else if (_hgWg) {'));
  t('#242b (D) _recordAppliedBonusTx conoce dup_reported', /dup_reported: +\{ source: 'bono_informado_en_carga_repetida'/.test(src));
  t('#242b (D) comentario del publicista corregido (no "sigue vivo")', /El de 1ª carga por PUBLICISTA NO\s*\n?\s*\/\/ sigue vivo/.test(settle));
  const dups = (src.match(/^(async )?function [A-Za-z0-9_$]+/gm) || []).map((s) => s.split(' ').pop());
  t('ninguna función declarada dos veces en server.js', new Set(dups).size === dups.length);
  // panel
  const adm = fs.readFileSync(path.join(__dirname, '..', 'public', 'adminprivado2026', 'admin.js'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'adminprivado2026', 'index.html'), 'utf8');
  t('panel: funciones del onclick expuestas en window', /window\.saveGeneralDepositBonusCfg = /.test(adm) && /window\._gbPreview = /.test(adm) && /onclick="saveGeneralDepositBonusCfg\(\)"/.test(html));
  t('panel: la tarjeta se carga con COMANDOS', /loadGeneralDepositBonusCfg\(\); \/\/ #242/.test(adm));
  t('panel: etiqueta del origen en Transacciones', /general_deposit_bonus: '🎉 bono general de carga'/.test(adm));

  console.log(`\n${bad ? '❌' : '✅'} bono general: ${ok} OK, ${bad} con error`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('❌ el test se cayó:', e); process.exit(1); });
