import { DurableObject } from 'cloudflare:workers';
import { b64u, newVapidKeys, sendPush } from './push.js';

const DAY = 86400_000;
const SESSION_LIFE = 365 * DAY;
const ATTEMPT_WINDOW = 15 * 60_000;
const ATTEMPTS_PER_VISITOR = 5;
const ATTEMPTS_TOTAL = 30;

const digest = async (text) => b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

// One instance holds everything: this app has a single user.
export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS logins (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS attempts (visitor TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS subscriptions (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS alerts (id TEXT PRIMARY KEY, due INTEGER NOT NULL, sent INTEGER NOT NULL, result TEXT NOT NULL);
    `);
  }

  get(key) {
    const row = this.sql.exec('SELECT value FROM kv WHERE key = ?', key).toArray()[0];
    return row ? JSON.parse(row.value) : null;
  }
  set(key, value) {
    this.sql.exec('INSERT OR REPLACE INTO kv VALUES (?, ?)', key, JSON.stringify(value));
  }
  remove(key) {
    this.sql.exec('DELETE FROM kv WHERE key = ?', key);
  }

  // --- Login ---

  async login(passphrase, visitor) {
    const now = Date.now();
    this.sql.exec('DELETE FROM attempts WHERE at < ?', now - ATTEMPT_WINDOW);
    const { mine, total } = this.sql
      .exec('SELECT COUNT(*) AS total, COALESCE(SUM(visitor = ?), 0) AS mine FROM attempts', visitor).one();
    if (mine >= ATTEMPTS_PER_VISITOR || total >= ATTEMPTS_TOTAL) return { error: 'locked' };
    // Count the attempt before any await, so parallel guesses can't slip past the limit.
    this.sql.exec('INSERT INTO attempts VALUES (?, ?)', visitor, now);

    // Equal-length digests let the comparison run in constant time.
    const [a, b] = await Promise.all([passphrase, this.env.PASSPHRASE].map(digest));
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    if (diff) return { error: 'wrong' };

    this.sql.exec('DELETE FROM attempts WHERE visitor = ?', visitor);
    this.sql.exec('DELETE FROM logins WHERE expires < ?', now);
    const token = b64u(crypto.getRandomValues(new Uint8Array(32)));
    // Tied to the passphrase: changing it signs every device out.
    this.sql.exec('INSERT INTO logins VALUES (?, ?)', await digest(token + this.env.PASSPHRASE), now + SESSION_LIFE);
    return { token, maxAge: SESSION_LIFE / 1000 };
  }

  async isLoggedIn(token) {
    const hash = await digest(token + this.env.PASSPHRASE);
    return this.sql.exec('SELECT 1 FROM logins WHERE hash = ? AND expires > ?', hash, Date.now()).toArray().length > 0;
  }

  async logout(token) {
    this.sql.exec('DELETE FROM logins WHERE hash = ?', await digest(token + this.env.PASSPHRASE));
  }

  // --- Rest alert ---

  async vapid() {
    return this.ctx.blockConcurrencyWhile(async () => {
      if (!this.get('vapid')) this.set('vapid', await newVapidKeys());
      return this.get('vapid');
    });
  }

  async status() {
    return {
      publicKey: (await this.vapid()).publicKey,
      timer: this.get('timer'),
      now: Date.now(),
      alerts: this.sql.exec('SELECT id, due, sent, result FROM alerts ORDER BY due DESC LIMIT 12').toArray(),
    };
  }

  subscribe({ endpoint, p256dh, auth }) {
    this.sql.exec('INSERT OR REPLACE INTO subscriptions VALUES (?, ?, ?)', endpoint, p256dh, auth);
  }

  // Starting a timer replaces any earlier one, so there is never more than one alert waiting.
  async startTimer({ id, ms, body, origin }) {
    if (!this.sql.exec('SELECT 1 FROM subscriptions LIMIT 1').toArray().length) return { error: 'not_subscribed' };
    const timer = { id, endsAt: Date.now() + ms, body, origin };
    this.set('timer', timer);
    await this.ctx.storage.setAlarm(timer.endsAt);
    return { endsAt: timer.endsAt };
  }

  async cancelTimer(id) {
    if (this.get('timer')?.id !== id) return;
    this.remove('timer');
    await this.ctx.storage.deleteAlarm();
  }

  async alarm() {
    const timer = this.get('timer');
    if (!timer) return;
    if (timer.endsAt > Date.now()) return this.ctx.storage.setAlarm(timer.endsAt);
    // Removed first: if anything below fails, one missed alert is better than repeated ones.
    this.remove('timer');

    const sent = Date.now();
    const vapid = await this.vapid();
    const subs = this.sql.exec('SELECT * FROM subscriptions').toArray();
    const results = await Promise.all(subs.map((sub) => this.deliver(sub, timer, vapid)));
    const result = results.includes('ok') ? 'ok' : (results[0] ?? 'no phone registered');
    this.sql.exec('INSERT OR REPLACE INTO alerts VALUES (?, ?, ?, ?)', timer.id, timer.endsAt, sent, result);
    this.sql.exec('DELETE FROM alerts WHERE id NOT IN (SELECT id FROM alerts ORDER BY due DESC LIMIT 50)');
  }

  async deliver(sub, timer, vapid) {
    // "web_push: 8030" lets iOS 18.4+ show this itself; older versions pass it to sw.js.
    const message = {
      web_push: 8030,
      notification: { title: "Rest's up", body: timer.body, navigate: timer.origin + '/', tag: 'rest', silent: false },
    };
    let result;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await sendPush(sub, message, { vapid, subject: timer.origin, ttl: 60 });
        if (res.ok) return 'ok';
        result = `${res.status} ${(await res.text()).slice(0, 120)}`.trim();
        if (res.status === 404 || res.status === 410) {
          this.sql.exec('DELETE FROM subscriptions WHERE endpoint = ?', sub.endpoint);
          return 'expired';
        }
        if (res.status < 500) return result;
      } catch (err) {
        result = err.name === 'TimeoutError' ? 'timed out' : 'could not connect';
        // A timed-out request may still have gone through, so don't risk a second alert.
        if (err.name === 'TimeoutError') return result;
      }
    }
    return result;
  }
}
