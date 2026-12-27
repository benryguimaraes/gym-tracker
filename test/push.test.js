import test from 'node:test';
import assert from 'node:assert/strict';
import { b64u, encrypt, newVapidKeys, unb64u, vapidHeader } from '../src/push.js';

// Published example: RFC 8291, section 5 and appendix A.
test('encryption matches the RFC 8291 example', async () => {
  const pub = unb64u('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8');
  const jwk = {
    kty: 'EC', crv: 'P-256', d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
    x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33)),
  };
  const alg = { name: 'ECDH', namedCurve: 'P-256' };
  const keyPair = {
    publicKey: await crypto.subtle.importKey('raw', pub, alg, true, []),
    privateKey: await crypto.subtle.importKey('jwk', jwk, alg, false, ['deriveBits']),
  };
  const out = await encrypt('When I grow up, I want to be a watermelon', {
    p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
    auth: 'BTBZMqHH6r4Tts7J_aSIgg',
  }, { keyPair, salt: unb64u('DGv6ra1nlYgDCS1FRnbzlw') });
  assert.equal(b64u(out),
    'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
});

test('server identity is signed for the push service', async () => {
  const keys = await newVapidKeys();
  const header = await vapidHeader('https://web.push.apple.com/abc', 'https://gym.example', keys);
  const [, token, k] = header.match(/^vapid t=(.+), k=(.+)$/);
  assert.equal(k, keys.publicKey);
  const [head, body, sig] = token.split('.');
  const claims = JSON.parse(new TextDecoder().decode(unb64u(body)));
  assert.equal(claims.aud, 'https://web.push.apple.com');
  assert.ok(claims.exp - Date.now() / 1000 < 24 * 3600);
  const pub = await crypto.subtle.importKey('raw', unb64u(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, unb64u(sig), new TextEncoder().encode(`${head}.${body}`)));
});
