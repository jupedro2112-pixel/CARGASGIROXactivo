#!/usr/bin/env node
// #250 (réplica #279c de BUFFALOGIROX): el alta PÚBLICA nunca vincula un jugador que ya existe en 1girox.
// Chequeo de texto sobre server.js: cada ruta pública rechaza alreadyExists ANTES de crear el User local,
// y el login sigue vinculando solo después de validar la clave contra 1girox.
'use strict';
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
let ok = 0, fail = 0;
function check(name, cond) { if (cond) { ok++; console.log('OK  ' + name); } else { fail++; console.log('FAIL ' + name); } }
function routeBody(sig) {
  const i = src.indexOf(sig);
  if (i < 0) return null;
  const rest = src.slice(i + sig.length);
  const m = rest.search(/\napp\.(get|post|put|patch|delete|use)\(/);
  return rest.slice(0, m < 0 ? rest.length : m);
}
function firstIdx(body, re) { const m = body.match(re); return m ? m.index : -1; }

const routes = [
  { name: 'register', sig: "app.post('/api/auth/register', ", reject: /if \(jgResult\.alreadyExists\)[\s\S]{0,300}?status\(400\)[\s\S]{0,80}?ya está en uso/ },
  { name: 'register-quick', sig: "app.post('/api/auth/register-quick', ", reject: /if \(jgResult\.alreadyExists\)[\s\S]{0,40}?status\(400\)[\s\S]{0,80}?ya está en uso/ },
  { name: 'landing/signup', sig: "app.post('/api/landing/signup', ", reject: /if \(result\.alreadyExists\)[\s\S]{0,300}?status\(409\)/ },
];
for (const r of routes) {
  const body = routeBody(r.sig);
  check(`${r.name}: ruta encontrada`, !!body);
  if (!body) continue;
  const iRej = firstIdx(body, r.reject);
  const iCreate = firstIdx(body, /User\.create\(/);
  const iChat = firstIdx(body, /ChatStatus\.(create|updateOne|findOneAndUpdate)\(/);
  const iRef = firstIdx(body, /ReferralEvent\.create\(/);
  check(`${r.name}: rechaza alreadyExists`, iRej >= 0);
  check(`${r.name}: rechazo antes de User.create`, iRej >= 0 && iCreate > iRej);
  check(`${r.name}: rechazo antes de ChatStatus`, iChat < 0 || iChat > iRej);
  check(`${r.name}: rechazo antes de ReferralEvent`, iRef < 0 || iRef > iRej);
  check(`${r.name}: no marca 'linked'`, !/alreadyExists \? 'linked'|syncStatus = 'linked'/.test(body));
}

// Landing con key de publicista: createUserAsPublisher devuelve success:false si el nombre existe ⇒ ya rechaza.
const pk = fs.readFileSync(path.join(__dirname, '..', 'src', 'services', 'giroxPublisherKeys.js'), 'utf8');
check('createUserAsPublisher: nombre existente = success:false', /success:\s*false,\s*\n\s*alreadyExists:\s*true/.test(pk));
const land = routeBody("app.post('/api/landing/signup', ") || '';
check('landing publicista: !result.success corta antes de crear', /createUserAsPublisher\([\s\S]{0,120}?if \(!result\.success\)[\s\S]{0,300}?status\(502\)/.test(land));

// Login: sigue vinculando, pero solo después de validar la clave contra 1girox.
const login = routeBody("app.post('/api/auth/login', ") || '';
const iVal = firstIdx(login, /girox\.validateCredentials\(/);
const iInvalid = firstIdx(login, /if \(!gxAuth\.valid\)/);
const iLink = firstIdx(login, /giroxSyncStatus: 'linked'/);
check('login: valida la clave en 1girox', iVal >= 0 && iInvalid > iVal);
check('login: vincula (linked) después de validar', iLink > iInvalid);

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
