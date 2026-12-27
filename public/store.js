// Saved data. Each item is its own document in the viewer's private area.
// Every change goes through an outbox kept in this browser, so a dropped signal doesn't lose it.
import { addDays, dateKey } from './logic.js';

const LISTS = ['sessions', 'routines', 'exercises', 'meals', 'savedMeals', 'measurements', 'reviews', 'settings'];
const OUTBOX = 'gym.outbox';
const PERMANENT = new Set(['invalid_argument', 'quota_exceeded', 'transform_error']);

export const local = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  },
};

const base = Object.fromEntries(LISTS.map((l) => [l, new Map()])); // what the server last told us
const confirmed = new Set();
let outbox = local.get(OUTBOX) ?? []; // [{ list, id, data }], data null = delete
let refs = null;
let busy = false;
let delay = 4000;
let retryTimer;
let notify = () => {};

// phase: loading | ready | slow | unavailable
export const status = { phase: 'loading', pending: outbox.length, failed: null };

function changed() {
  status.pending = outbox.length;
  notify();
}

export function all(list) {
  const out = new Map(base[list]);
  for (const op of outbox) {
    if (op.list !== list) continue;
    if (op.data) out.set(op.id, op.data);
    else out.delete(op.id);
  }
  return [...out].map(([id, data]) => ({ ...data, id }));
}
export const one = (list, id) => all(list).find((x) => x.id === id) ?? null;
export const setting = (key, fallback) => one('settings', key)?.value ?? fallback;
export const newId = () => crypto.randomUUID();

export function put(list, { id, ...data }) {
  queue(list, id, JSON.parse(JSON.stringify(data)));
}
export const remove = (list, id) => queue(list, id, null);
export const saveSetting = (key, value) => put('settings', { id: key, value });

function queue(list, id, data) {
  outbox = [...outbox.filter((op) => op.list !== list || op.id !== id), { list, id, data }];
  local.set(OUTBOX, outbox);
  status.failed = null;
  changed();
  flush();
}

const within = (promise, ms) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject({ code: 'unavailable' }), ms)),
]);

export async function flush() {
  if (busy || !refs || !outbox.length) return;
  busy = true;
  clearTimeout(retryTimer);
  try {
    while (outbox.length) {
      const op = outbox[0];
      const ref = refs[op.list].doc(op.id);
      await within(op.data ? ref.set(op.data) : ref.delete(), 15000);
      if (op.data) base[op.list].set(op.id, op.data);
      else base[op.list].delete(op.id);
      outbox = outbox.filter((x) => x !== op); // a newer change to the same item stays queued
      local.set(OUTBOX, outbox);
      delay = 4000;
      status.failed = null;
      changed();
    }
  } catch (err) {
    status.failed = err?.code ?? 'unavailable';
    if (!PERMANENT.has(status.failed)) {
      retryTimer = setTimeout(flush, delay);
      delay = Math.min(delay * 2, 60000);
    }
    changed();
  } finally {
    busy = false;
  }
}

export async function start(onChange) {
  notify = onChange;
  const slow = setTimeout(() => {
    if (status.phase === 'loading') { status.phase = 'slow'; changed(); }
  }, 10000);
  const giveUp = () => { clearTimeout(slow); status.phase = 'unavailable'; changed(); };

  let db, uid;
  try {
    const [d, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
    db = d;
    uid = await user?.id();
  } catch { /* handled below */ }
  if (!db || !uid) return giveUp();

  refs = Object.fromEntries(LISTS.map((l) => [l, db.collection(`data/users/${uid}/lists/${l}`)]));
  // Food charts cover a few weeks, so older meals aren't loaded. Export still includes them.
  const mealsSince = addDays(dateKey(new Date()), -120);
  for (const list of LISTS) {
    const query = list === 'meals' ? refs.meals.where('date', '>=', mealsSince) : refs[list];
    query.onSnapshot((snap) => {
      base[list] = new Map(snap.docs.map((doc) => [doc.id, doc.data()]));
      if (!snap.metadata.fromCache) confirmed.add(list);
      if (confirmed.size === LISTS.length) { clearTimeout(slow); status.phase = 'ready'; }
      changed();
    }, giveUp);
  }
  addEventListener('online', flush);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && flush());
  flush();
}

export async function exportAll() {
  const out = {};
  for (const list of LISTS) {
    if (refs) {
      const snap = await within(refs[list].get(), 20000);
      if (snap.metadata.fromCache) throw { code: 'unavailable' };
      out[list] = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      // Include anything still waiting to be saved.
      for (const op of outbox.filter((o) => o.list === list)) {
        out[list] = out[list].filter((x) => x.id !== op.id);
        if (op.data) out[list].push({ ...op.data, id: op.id });
      }
    } else {
      throw { code: 'unavailable' };
    }
  }
  return out;
}
