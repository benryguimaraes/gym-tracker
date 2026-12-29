// Pure calculations: no page, storage or clock access, so everything here can be tested.

export const LOW = 8;
export const HIGH = 12;

// --- Units: stored and shown in kg, km and cm ---

const FACTORS = { kg: 1, lb: 0.45359237, km: 1, mi: 1.609344, m: 0.001, cm: 1, in: 2.54 };
export const UNITS = { weight: ['kg', 'lb'], distance: ['km', 'mi', 'm'], length: ['cm', 'in'] };

export function parseNum(text) {
  const s = String(text ?? '').trim().replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}
export function toMetric(text, unit) {
  const n = parseNum(text);
  return n === null ? null : n * FACTORS[unit];
}
export const round = (n, places = 1) => Number(n.toFixed(places));
export const fmt = (n, places = 1) => round(n, places).toLocaleString('en-GB', { maximumFractionDigits: places });

export function clock(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
export function duration(sec) {
  const s = Math.max(0, Math.round(sec));
  const hours = Math.floor(s / 3600), min = Math.floor((s % 3600) / 60);
  if (hours) return `${hours}h ${min}m`;
  return s % 60 ? `${min}m ${s % 60}s` : `${min}m`;
}
export const pace = (sec, km) => (sec > 0 && km > 0 ? sec / km : null);

// --- Dates: 'YYYY-MM-DD' in the viewer's own calendar ---

export const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNumber = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 86400000);
export const addDays = (key, n) => new Date((dayNumber(key) + n) * 86400000).toISOString().slice(0, 10);
export const weekday = (key) => (dayNumber(key) + 3) % 7; // Monday = 0
export const weekStart = (key) => addDays(key, -weekday(key));
export const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);

// --- Sessions ---

export const isCardio = (type) => type === 'cardio' || type === 'cardiotime';
export const byTime = (a, b) => a.date.localeCompare(b.date) || (a.start ?? 0) - (b.start ?? 0) || String(a.id).localeCompare(String(b.id));
export const working = (item) => (item.sets ?? []).filter((s) => !s.warm);

export const volume = (item) => working(item).reduce((sum, s) => sum + (s.kg ?? 0) * (s.reps ?? 0), 0);

export function sessionTotals(session) {
  const out = { sets: 0, kg: 0, km: 0, sec: 0 };
  for (const item of session.items) {
    if (isCardio(item.type)) {
      out.km += item.km ?? 0;
      out.sec += item.sec ?? 0;
    } else {
      out.sets += working(item).length;
      out.kg += volume(item);
    }
  }
  return out;
}

// Consecutive weeks with a session. A week in progress doesn't break the streak.
export function streak(sessions, today) {
  const weeks = new Set(sessions.map((s) => weekStart(s.date)));
  let week = weekStart(today);
  if (!weeks.has(week)) week = addDays(week, -7);
  let n = 0;
  while (weeks.has(week)) { n++; week = addDays(week, -7); }
  return n;
}

// Sessions that extended the weekly streak, as { sessionId: weeks }. Only the first session of a week counts.
export function streakNews(sessions) {
  const out = {};
  let week = null, n = 0;
  for (const s of [...sessions].sort(byTime)) {
    const w = weekStart(s.date);
    if (w === week) continue;
    n = week && addDays(week, 7) === w ? n + 1 : 1;
    week = w;
    if (n > 1) out[s.id] = n;
  }
  return out;
}

// Weekly totals, oldest first, ending with this week. kind: gym | cardio.
// Gym time is the whole visit; cardio counts only the cardio itself, wherever it was logged.
export function weekly(sessions, today, kind, count = 12) {
  const start = addDays(weekStart(today), -7 * (count - 1));
  const weeks = Array.from({ length: count }, (_, i) => ({ start: addDays(start, 7 * i), end: addDays(start, 7 * i + 6), workouts: 0, sec: 0, kg: 0, km: 0, paced: 0, untimed: 0 }));
  for (const s of sessions) {
    const week = weeks[Math.floor(daysBetween(start, s.date) / 7)];
    if (!week) continue;
    if (kind === 'gym') {
      if (!s.items.some((i) => !isCardio(i.type))) continue;
      week.workouts++;
      week.sec += (s.minutes ?? 0) * 60;
      week.kg += sessionTotals(s).kg;
      if (!s.minutes) week.untimed++;
      continue;
    }
    const cardio = s.items.filter((i) => isCardio(i.type));
    if (!cardio.length) continue;
    week.workouts++;
    for (const i of cardio) {
      week.sec += i.sec ?? 0;
      week.km += i.km ?? 0;
      if (i.km > 0) week.paced += i.sec ?? 0;
    }
  }
  return weeks;
}

// Best marks per exercise, and which sessions set a new one.
// The first time you do an exercise sets the baseline and isn't flagged as a new record.
export function records(sessions) {
  const best = {};
  const news = {};
  for (const s of [...sessions].sort(byTime)) {
    const found = new Map(); // one flag per exercise and kind in each session
    const before = structuredClone(best);
    const beat = (ex, kind, value, better, extra) => {
      const mine = (best[ex] ??= {});
      if (!mine[kind] || better(value, mine[kind].value)) {
        mine[kind] = { value, date: s.date, session: s.id, ...extra };
        const old = before[ex]?.[kind];
        if (old && better(value, old.value)) found.set(`${ex}/${kind}`, { ex, kind, value, ...extra });
      } else if (kind === 'weight' && value === mine[kind].value && extra.reps > mine[kind].reps) {
        mine[kind] = { ...mine[kind], reps: extra.reps, date: s.date, session: s.id };
      }
    };
    const more = (a, b) => a > b;
    const less = (a, b) => a < b;
    for (const item of s.items) {
      if (isCardio(item.type)) {
        if (item.km > 0) beat(item.ex, 'distance', item.km, more);
        // Under 1 km, pace says more about a sprint than about fitness.
        if (item.km >= 1 && item.sec > 0) beat(item.ex, 'pace', item.sec / item.km, less);
        if (item.type === 'cardiotime' && item.sec > 0) beat(item.ex, 'time', item.sec, more);
        continue;
      }
      for (const set of working(item)) {
        if (item.type === 'time') { if (set.sec > 0) beat(item.ex, 'time', set.sec, more); }
        else if (!(set.reps > 0)) continue;
        else if (set.kg > 0) beat(item.ex, 'weight', set.kg, more, { reps: set.reps });
        else if (item.type === 'body' || item.bw) beat(item.ex, 'reps', set.reps, more);
      }
    }
    if (found.size) news[s.id] = [...found.values()];
  }
  return { best, news };
}

// Every time an exercise was done, oldest first.
export function history(sessions, ex) {
  const out = [];
  for (const s of [...sessions].sort(byTime)) {
    const items = s.items.filter((i) => i.ex === ex);
    if (!items.length) continue;
    if (isCardio(items[0].type)) {
      const km = items.reduce((n, i) => n + (i.km ?? 0), 0);
      const sec = items.reduce((n, i) => n + (i.sec ?? 0), 0);
      out.push({ session: s.id, date: s.date, km, sec, pace: pace(sec, km) });
      continue;
    }
    const sets = items.flatMap(working);
    if (!sets.length) continue;
    out.push({
      session: s.id,
      date: s.date,
      sets,
      top: Math.max(...sets.map((x) => x.kg ?? 0)),
      volume: items.reduce((n, i) => n + volume(i), 0),
      reps: sets.reduce((n, x) => n + (x.reps ?? 0), 0),
      sec: Math.max(...sets.map((x) => x.sec ?? 0)),
    });
  }
  return out;
}

export const inRange = (reps) => reps >= LOW && reps <= HIGH;

// --- Coaching ---

export const GOALS = {
  muscle: { name: 'Build muscle', sets: 3, rest: 90, kcal: 35, protein: 1.8, note: '3 to 4 sets per exercise, about 90 seconds between sets' },
  strength: { name: 'Get stronger', sets: 4, rest: 180, kcal: 33, protein: 1.8, note: '4 to 5 sets per exercise, about 3 minutes between sets' },
  fat: { name: 'Lose fat', sets: 3, rest: 60, kcal: 27, protein: 2, note: '3 sets per exercise, about 1 minute between sets' },
};

const half = (n) => Math.round(n * 2) / 2;

// past: this exercise's history, oldest first. Returns null when there's nothing to go on.
export function suggest(past, type) {
  if (type !== 'weight' && type !== 'body') return null;
  const last = past.at(-1);
  if (!last) return null;
  const before = past.at(-2);
  const short = (h) => h?.sets.some((s) => s.reps < LOW);

  if (last.sets.every((s) => s.reps >= HIGH)) {
    const kg = half(last.top + (last.top >= 20 || type === 'body' ? 2.5 : 1));
    return { kind: 'up', kg, text: last.top > 0 ? `Try ${fmt(kg)} kg${type === 'body' ? ' added' : ''}` : `Try a harder version, or add ${fmt(kg)} kg`, why: `Every set reached ${HIGH} reps last time.` };
  }
  if (short(last) && short(before)) {
    const kg = half(last.top * 0.95);
    const lower = last.top > 0 && kg < last.top;
    return {
      kind: 'hold', kg: last.top,
      text: lower ? `Stay at ${fmt(last.top)} kg, or drop to ${fmt(kg)} kg` : 'Keep it the same, or use an easier version',
      why: `Some sets were under ${LOW} reps in your last two sessions.`,
    };
  }
  return {
    kind: 'reps', kg: last.top,
    text: last.top > 0 ? `Stay at ${fmt(last.top)} kg and add reps` : 'Add reps',
    why: `Work towards ${HIGH} reps on every set.`,
  };
}

// A rough starting point from body weight. Never below 1,500 kcal.
export function targets(goal, kg) {
  const g = GOALS[goal];
  if (!g || !(kg > 0)) return null;
  return {
    kcal: Math.min(4500, Math.max(1500, Math.round((kg * g.kcal) / 50) * 50)),
    protein: Math.min(250, Math.round((kg * g.protein) / 5) * 5),
  };
}

export function dayTotals(meals, date) {
  const out = { kcal: 0, protein: 0, count: 0 };
  for (const m of meals) {
    if (m.date !== date) continue;
    out.kcal += m.kcal;
    out.protein += m.protein ?? 0;
    out.count++;
  }
  return out;
}

// One week of eating, Monday to Sunday. Averages cover days with meals logged,
// and leave out today while there are other days to go on, as today isn't finished.
export function foodWeek(meals, start, today) {
  const days = Array.from({ length: 7 }, (_, i) => { const date = addDays(start, i); return { date, ...dayTotals(meals, date) }; });
  const logged = days.filter((d) => d.count > 0);
  const finished = logged.filter((d) => d.date !== today);
  const used = finished.length ? finished : logged;
  const mean = (key) => (used.length ? used.reduce((n, d) => n + d[key], 0) / used.length : null);
  return { days, logged: logged.length, kcal: mean('kcal'), protein: mean('protein'), withoutToday: used.length < logged.length };
}

// --- Restoring a backup ---

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string';
const isNum = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const optional = (check) => (v) => v === undefined || v === null || check(v);
const isDate = (v) => isText(v) && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const isTyped = (v) => isObj(v) && ['string', 'number'].includes(typeof v.v) && Object.hasOwn(FACTORS, v.u);
const TYPES = new Set(['weight', 'body', 'time', 'cardio', 'cardiotime']);

const isSet = (type) => (s) => isObj(s) && (type === 'time' ? isNum(s.sec) : isNum(s.kg) && isNum(s.reps) && isTyped(s.w));
const isItem = (i) => isObj(i) && isText(i.ex) && isText(i.name) && TYPES.has(i.type)
  && (isCardio(i.type) ? isNum(i.sec) && optional(isNum)(i.km) && optional(isTyped)(i.d) : Array.isArray(i.sets) && i.sets.every(isSet(i.type)));

const isItemFood = (f) => isObj(f) && isText(f.name) && isNum(f.kcal) && isNum(f.protein) && isObj(f.units) && Object.values(f.units).every(isNum);
const isPart = (p) => isObj(p) && (p.item !== undefined ? isItemFood(p.item) && isText(p.unit) && isNum(p.qty) : p.food === undefined ? isText(p.name) && isNum(p.kcal) && isNum(p.protein) : isText(p.food) && isText(p.unit) && isNum(p.qty));
const isMeal = (m) => isText(m.name) && isNum(m.kcal) && isNum(m.protein) && optional((v) => Array.isArray(v) && v.every(isPart))(m.parts);
const SETTINGS = {
  goal: (v) => Object.hasOwn(GOALS, v),
  rest: (v) => typeof v === 'boolean',
  targets: optional((v) => isObj(v) && isNum(v.kcal) && isNum(v.protein)),
  units: (v) => isObj(v) && Object.entries(v).every(([kind, u]) => Object.hasOwn(UNITS, kind) && UNITS[kind].includes(u)),
};
const CHECKS = {
  sessions: (s) => isDate(s.date) && isText(s.name) && optional(isNum)(s.start) && optional(isNum)(s.minutes) && optional(isText)(s.note) && Array.isArray(s.items) && s.items.every(isItem),
  routines: (r) => isText(r.name) && Array.isArray(r.items) && r.items.every((i) => isObj(i) && isText(i.ex) && isText(i.name) && TYPES.has(i.type) && isNum(i.sets)),
  exercises: (e) => isText(e.name) && isText(e.group) && TYPES.has(e.type),
  foods: (f) => isItemFood(f) && ['food', 'extra'].includes(f.kind),
  meals: (m) => isDate(m.date) && isMeal(m),
  savedMeals: isMeal,
  measurements: (m) => isDate(m.date) && optional(isNum)(m.kg) && isObj(m.typed) && Object.values(m.typed).every(isTyped) && isObj(m.cm) && Object.values(m.cm).every(isNum),
  settings: (s) => Object.hasOwn(SETTINGS, s.id) && SETTINGS[s.id](s.value),
};

// Reads a backup file's text. Returns { lists, count, skipped }, or null if it isn't one.
// Files exported from the earlier version inside Claude have the same shape.
export function readBackup(text) {
  let file;
  try { file = JSON.parse(text); } catch { return null; }
  if (!isObj(file) || !Array.isArray(file.sessions)) return null;
  const lists = {};
  let count = 0, skipped = 0;
  for (const [list, check] of Object.entries(CHECKS)) {
    const rows = Array.isArray(file[list]) ? file[list] : [];
    lists[list] = rows.filter((row) => isObj(row) && isText(row.id) && row.id !== '' && check(row));
    if (list === 'settings') continue;
    count += lists[list].length;
    skipped += rows.length - lists[list].length;
  }
  return { lists, count, skipped };
}
