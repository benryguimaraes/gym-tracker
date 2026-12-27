export { Store } from './store.js';

const COOKIE = '__Host-gym';
const MIN_PASSPHRASE = 12;
const MAX_REST_MS = 30 * 60_000;

const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
const isText = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;

function isPushEndpoint(value) {
  if (!isText(value, 1000)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.hostname === 'localhost'; // localhost: automated tests
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, url);
    } catch (err) {
      console.error(err);
      return json({ error: 'server' }, 500);
    }
  },
};

async function api(request, env, url) {
  if ((env.PASSPHRASE ?? '').length < MIN_PASSPHRASE) return json({ error: 'no_passphrase' }, 503);

  const store = env.STORE.get(env.STORE.idFromName('me'));
  const route = `${request.method} ${url.pathname.slice(5)}`;
  let body = {};
  if (request.method !== 'GET') {
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);
    try { body = await request.json(); } catch { body = null; }
    if (!body || typeof body !== 'object') return json({ error: 'bad_request' }, 400);
  }

  if (route === 'POST login') {
    if (!isText(body.passphrase, 500)) return json({ error: 'wrong' }, 401);
    const out = await store.login(body.passphrase, request.headers.get('CF-Connecting-IP') ?? 'local');
    if (out.error) return json({ error: out.error }, out.error === 'locked' ? 429 : 401);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(out.token, out.maxAge) });
  }

  const token = (request.headers.get('Cookie') ?? '').match(/(?:^|;\s*)__Host-gym=([\w-]+)/)?.[1];
  if (!token || !(await store.isLoggedIn(token))) return json({ error: 'login' }, 401);

  switch (route) {
    case 'POST logout':
      await store.logout(token);
      return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });
    case 'GET status':
      return json(await store.status());
    case 'POST subscribe': {
      const { endpoint, keys } = body;
      if (!isPushEndpoint(endpoint) || !isText(keys?.p256dh, 200) || !isText(keys?.auth, 100)) {
        return json({ error: 'bad_request' }, 400);
      }
      await store.subscribe({ endpoint, p256dh: keys.p256dh, auth: keys.auth });
      return json({ ok: true });
    }
    case 'POST timer': {
      const { id, ms, text } = body;
      if (!isText(id, 64) || !Number.isFinite(ms) || ms < 0 || ms > MAX_REST_MS || !isText(text, 120)) {
        return json({ error: 'bad_request' }, 400);
      }
      const out = await store.startTimer({ id, ms: Math.round(ms), body: text, origin: url.origin });
      return json(out, out.error ? 409 : 200);
    }
    case 'POST timer/cancel':
      if (!isText(body.id, 64)) return json({ error: 'bad_request' }, 400);
      await store.cancelTimer(body.id);
      return json({ ok: true });
    default:
      return json({ error: 'not_found' }, 404);
  }
}
