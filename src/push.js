// Web Push: message encryption (RFC 8291 / RFC 8188) and server identity (VAPID, RFC 8292).
const enc = new TextEncoder();

export const b64u = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb64u = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

async function hkdf(salt, ikm, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

// `fixed` ({ keyPair, salt }) is only for checking against the published test vector.
export async function encrypt(text, { p256dh, auth }, fixed = {}) {
  const ecdh = { name: 'ECDH', namedCurve: 'P-256' };
  const theirRaw = unb64u(p256dh);
  const theirs = await crypto.subtle.importKey('raw', theirRaw, ecdh, false, []);
  const ours = fixed.keyPair ?? (await crypto.subtle.generateKey(ecdh, true, ['deriveBits']));
  const salt = fixed.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const ourRaw = new Uint8Array(await crypto.subtle.exportKey('raw', ours.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs }, ours.privateKey, 256));

  const ikm = await hkdf(unb64u(auth), shared, concat(enc.encode('WebPush: info\0'), theirRaw, ourRaw), 32);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const plain = concat(enc.encode(text), new Uint8Array([2]));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, plain));
  return concat(salt, new Uint8Array([0, 0, 16, 0, ourRaw.length]), ourRaw, cipher);
}

export async function newVapidKeys() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return {
    publicKey: b64u(await crypto.subtle.exportKey('raw', pair.publicKey)),
    privateJwk: await crypto.subtle.exportKey('jwk', pair.privateKey),
  };
}

export async function vapidHeader(endpoint, subject, { publicKey, privateJwk }) {
  const alg = { name: 'ECDSA', namedCurve: 'P-256' };
  const key = await crypto.subtle.importKey('jwk', privateJwk, alg, false, ['sign']);
  const part = (o) => b64u(enc.encode(JSON.stringify(o)));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp, sub: subject })}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(unsigned));
  return `vapid t=${unsigned}.${b64u(sig)}, k=${publicKey}`;
}

export async function sendPush(sub, message, { vapid, subject, ttl }) {
  return fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: await vapidHeader(sub.endpoint, subject, vapid),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(ttl),
      Urgency: 'high',
    },
    body: await encrypt(JSON.stringify(message), sub),
    signal: AbortSignal.timeout(8000),
  });
}
