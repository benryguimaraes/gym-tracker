// Saved data, kept in this phone's browser database (IndexedDB). Nothing leaves the device.
const LISTS = ['sessions', 'routines', 'exercises', 'foods', 'meals', 'savedMeals', 'measurements', 'settings'];

// Small, quick-to-write storage for the workout in progress.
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

const data = Object.fromEntries(LISTS.map((l) => [l, new Map()]));
const waiting = new Map(); // changes not on disk yet: 'list/id' -> { list, id, data }, data null = delete
let db = null;
let writing = null;
let asked = false;
let notify = () => {};

// phase: loading | ready | unavailable
export const status = { phase: 'loading', failed: null };

export const all = (list) => [...data[list]].map(([id, d]) => ({ ...d, id }));
export const one = (list, id) => (data[list].has(id) ? { ...data[list].get(id), id } : null);
export const setting = (key, fallback) => one('settings', key)?.value ?? fallback;
export const newId = () => crypto.randomUUID();

export const put = (list, { id, ...d }) => change([{ list, id, data: JSON.parse(JSON.stringify(d)) }]);
export const remove = (list, id) => change([{ list, id, data: null }]);
export const saveSetting = (key, value) => put('settings', { id: key, value });

function change(ops) {
  for (const op of ops) {
    if (op.data) data[op.list].set(op.id, op.data);
    else data[op.list].delete(op.id);
    waiting.set(`${op.list}/${op.id}`, op);
  }
  notify();
  // Ask the browser not to clear this data when space runs low.
  if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => {}); }
  return flush();
}

const done = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = resolve;
  tx.onerror = tx.onabort = () => reject(tx.error);
});

// Resolves true once everything is on disk. All changes in a batch are saved together or not at all.
export function flush() {
  writing ??= write().finally(() => { writing = null; });
  return writing;
}
async function write() {
  if (!db) return false;
  while (waiting.size) {
    const batch = [...waiting];
    try {
      const tx = db.transaction('items', 'readwrite');
      for (const [key, op] of batch) {
        if (op.data) tx.objectStore('items').put(op, key);
        else tx.objectStore('items').delete(key);
      }
      await done(tx);
    } catch (err) {
      status.failed = err?.name === 'QuotaExceededError' ? 'full' : 'error';
      notify();
      return false;
    }
    for (const [key, op] of batch) if (waiting.get(key) === op) waiting.delete(key);
    if (status.failed) { status.failed = null; notify(); }
  }
  return true;
}

export async function start(onChange) {
  notify = onChange;
  try {
    db = await new Promise((resolve, reject) => {
      const open = indexedDB.open('gym-tracker', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('items');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    // iOS can drop the connection while the app is in the background.
    db.onclose = () => { db = null; reopen(); };
    const rows = await new Promise((resolve, reject) => {
      const all = db.transaction('items').objectStore('items').getAll();
      all.onsuccess = () => resolve(all.result);
      all.onerror = () => reject(all.error);
    });
    for (const op of rows) {
      if (data[op.list] && !waiting.has(`${op.list}/${op.id}`)) data[op.list].set(op.id, op.data);
    }
    status.phase = 'ready';
    flush();
  } catch {
    db = null;
    status.phase = 'unavailable';
  }
  notify();
}
function reopen() {
  const open = indexedDB.open('gym-tracker', 1);
  open.onsuccess = () => { db = open.result; db.onclose = () => { db = null; reopen(); }; flush(); };
  open.onerror = () => { status.failed = 'error'; notify(); };
}

// --- Backup ---

export const backup = () => ({
  app: 'gym-tracker',
  exported: new Date().toISOString(),
  units: 'kg, km, cm',
  ...Object.fromEntries(LISTS.map((l) => [l, all(l)])),
});

// lists: { sessions: [...], ... } already checked. Adds to what's here; the same entry is replaced, not doubled.
export const restore = (lists) => change(LISTS.flatMap((list) => (lists[list] ?? []).map(({ id, ...d }) => ({ list, id, data: d }))));
