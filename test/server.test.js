// Runs the real Worker locally, with a stand-in for Apple's push service.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { b64u } from '../src/push.js';

const PORT = 8791;
const BASE = `http://localhost:${PORT}`;
const PASS = 'correct horse battery';
const state = mkdtempSync(join(tmpdir(), 'gym-'));
const pushes = [];
let worker, pushServer, pushStatus = 201, cookie = '';

async function call(path, body, { ip = '1.1.1.1', origin = BASE, auth = true } = {}) {
  const res = await fetch(`${BASE}/api/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, ...(auth && { Cookie: cookie }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json(), setCookie: res.headers.get('set-cookie') };
}

async function subscribe() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  return call('subscribe', {
    endpoint: `http://localhost:${pushServer.address().port}/phone`,
    keys: { p256dh: b64u(await crypto.subtle.exportKey('raw', pair.publicKey)), auth: b64u(crypto.getRandomValues(new Uint8Array(16))) },
  });
}

before(async () => {
  pushServer = http.createServer((req, res) => {
    pushes.push({ at: Date.now(), headers: req.headers });
    req.resume().on('end', () => res.writeHead(pushStatus).end());
  });
  await new Promise((r) => pushServer.listen(0, r));
  worker = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', state, '--var', `PASSPHRASE:${PASS}`],
    { detached: true, stdio: 'ignore', env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' } });
  for (let i = 0; i < 120; i++) {
    try { await call('status'); return; } catch { await sleep(500); }
  }
  throw new Error('Worker did not start');
});

after(() => {
  try { process.kill(-worker.pid); } catch { /* already stopped */ }
  pushServer.close();
  rmSync(state, { recursive: true, force: true });
});

test('everything needs a login', async () => {
  for (const [path, body] of [['status'], ['subscribe', {}], ['timer', {}], ['timer/cancel', {}], ['logout', {}]]) {
    assert.equal((await call(path, body)).status, 401, path);
  }
});

test('login checks the passphrase and origin, and limits attempts', async () => {
  assert.equal((await call('login', { passphrase: PASS }, { origin: 'https://evil.example' })).status, 403);
  const guesses = await Promise.all(Array.from({ length: 8 }, () => call('login', { passphrase: 'nope' }, { ip: '9.9.9.9' })));
  assert.equal(guesses.filter((g) => g.status === 401).length, 5);
  assert.equal(guesses.filter((g) => g.status === 429).length, 3);
  const good = await call('login', { passphrase: PASS });
  assert.equal(good.status, 200);
  assert.match(good.setCookie, /HttpOnly; Secure; SameSite=Strict/);
  cookie = good.setCookie.split(';')[0];
  assert.equal((await call('status')).status, 200);
});

test('a timer needs a registered phone and sensible values', async () => {
  assert.equal((await call('timer', { id: 'a', ms: 1000, text: 'x' })).data.error, 'not_subscribed');
  assert.equal((await subscribe()).status, 200);
  assert.equal((await call('timer', { id: 'a', ms: 9e9, text: 'x' })).status, 400);
  assert.equal((await call('subscribe', { endpoint: 'http://example.com', keys: { p256dh: 'a', auth: 'b' } })).status, 400);
});

test('one alert is sent, on time', async () => {
  pushes.length = 0;
  const due = Date.now() + 1500;
  await call('timer', { id: 'one', ms: 1500, text: 'Next set' });
  await sleep(4000);
  assert.equal(pushes.length, 1);
  assert.ok(Math.abs(pushes[0].at - due) < 1000, `off by ${pushes[0].at - due} ms`);
  assert.equal(pushes[0].headers.urgency, 'high');
  assert.equal(pushes[0].headers.ttl, '60');
  assert.equal((await call('status')).data.alerts[0].result, 'ok');
});

test('changing a timer replaces it, cancelling removes it', async () => {
  pushes.length = 0;
  await call('timer', { id: 'x', ms: 1000, text: 'x' });
  await call('timer', { id: 'y', ms: 2500, text: 'y' });
  await call('timer/cancel', { id: 'x' }); // a late cancel must not remove the newer timer
  await sleep(1700);
  assert.equal(pushes.length, 0);
  await sleep(2000);
  assert.equal(pushes.length, 1);
  await call('timer', { id: 'z', ms: 1000, text: 'z' });
  await call('timer/cancel', { id: 'z' });
  await sleep(2000);
  assert.equal(pushes.length, 1);
});

test('an expired phone registration is removed', async () => {
  pushStatus = 410;
  await call('timer', { id: 'gone', ms: 200, text: 'x' });
  await sleep(1500);
  assert.equal((await call('status')).data.alerts[0].result, 'expired');
  assert.equal((await call('timer', { id: 'g2', ms: 200, text: 'x' })).data.error, 'not_subscribed');
});

test('signing out ends the session', async () => {
  assert.equal((await call('logout', {})).status, 200);
  assert.equal((await call('status')).status, 401);
});
