// Drawing helpers: safe HTML templates, icons and charts.
import { addDays, daysBetween, fmt } from './logic.js';

class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const put = (v) => (v instanceof Safe ? v.s : Array.isArray(v) ? v.map(put).join('') : v === null || v === undefined || v === false ? '' : esc(v));

// Everything placed in the template is escaped, except other h`` templates.
export const h = (parts, ...values) => new Safe(parts.reduce((out, part, i) => out + put(values[i - 1]) + part));

const svg = (body) => new Safe(`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`);
export const icons = {
  home: svg('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),
  log: svg('<path d="M2 12h20M6 6v12M18 6v12M3.5 9v6M20.5 9v6"/>'),
  food: svg('<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21v-7M17 14c-2.5 0-3-3-3-6s1.5-5 3-5z"/>'),
  progress: svg('<path d="M4 4v16h16M8 15l4-5 3 3 5-7"/>'),
  tutorials: svg('<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),
  week: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 17v-3M12 17v-6M15 17v-4"/>'),
  activities: svg('<path d="M3 9h4l3-4 4 7 2-3h5M3 17h4l3-4 4 7 2-3h5"/>'),
  medal: svg('<circle cx="12" cy="15" r="5"/><path d="M9 11L6 3h4l2 5 2-5h4l-3 8"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  settings: svg('<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  next: svg('<path d="M9 5l7 7-7 7"/>'),
  tick: svg('<path d="M5 13l4 4L19 7"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  up: svg('<path d="M6 15l6-6 6 6"/>'),
  down: svg('<path d="M6 9l6 6 6-6"/>'),
};

// The app's logo: a loaded barbell whose plates rise like a chart. The home screen icons are the same drawing (tools/icon.html).
export const logo = new Safe(`<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><rect class="logo-back" width="100" height="100" rx="23"/>
  <rect class="logo-bar" x="12" y="46" width="76" height="8" rx="4"/><rect class="logo-1" x="22" y="36" width="14" height="28" rx="5"/><rect class="logo-2" x="41" y="27" width="14" height="46" rx="5"/><rect class="logo-3" x="60" y="17" width="14" height="66" rx="5"/></svg>`);

const DAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// This week as a loaded barbell: one plate per session.
export function barbell(sessions) {
  const shown = sessions.slice(0, 7);
  const plates = shown.map((s, i) => {
    const x = 74 + i * 33;
    const r = 58 - i * 3;
    const cls = s.cardio ? 'plate-cardio' : 'plate-lift';
    return `<g class="${cls}"><rect x="${x}" y="${70 - r}" width="29" height="${r * 2}" rx="6"/><text x="${x + 14.5}" y="76" text-anchor="middle">${DAY[s.weekday]}</text></g>`;
  }).join('');
  const label = `${sessions.length} session${sessions.length === 1 ? '' : 's'} this week`;
  return new Safe(`<svg class="barbell" viewBox="0 0 330 140" role="img" aria-label="${label}">
    <rect class="bar" x="0" y="66" width="60" height="8"/><rect class="bar" x="58" y="50" width="12" height="40" rx="3"/>
    <rect class="bar" x="70" y="61" width="252" height="18" rx="4"/>${plates}</svg>`);
}

// --- Line chart over time ---
// points: [{ date, value, text }]

const charts = new Map();
export const clearCharts = () => charts.clear();

export function chart(id, { title, points, format = fmt, head = 'Value' }) {
  if (!points.length) return '';
  charts.set(id, { points, format });
  const last = points.at(-1);
  return h`<figure class="chart">
    <figcaption>${title}<strong>${last.text ?? format(last.value)}</strong></figcaption>
    <div class="plot" id="chart-${id}" data-chart="${id}" tabindex="0" role="img" aria-label="${title}. ${points.length} points, latest ${last.text ?? format(last.value)}. Use the arrow keys to read each point."></div>
    <details><summary>Show as table</summary><table><thead><tr><th>Date</th><th>${head}</th></tr></thead>
      <tbody>${[...points].reverse().slice(0, 60).map((p) => h`<tr><td>${shortDate(p.date)}</td><td>${p.text ?? format(p.value)}</td></tr>`)}</tbody></table></details>
  </figure>`;
}

const parts = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
export const shortDate = (key) => parts(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const longDate = (key) => parts(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const weekRange = (start, end) => `${parts(start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - ${shortDate(end)}`;

function ticks(lo, hi) {
  const step0 = (hi - lo) / 3;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * mag).find((n) => n >= step0);
  const out = [];
  for (let v = Math.floor(lo / step) * step; v < hi + step; v += step) out.push(Number(v.toPrecision(10)));
  return out;
}

function draw(el) {
  const spec = charts.get(el.dataset.chart);
  const W = el.clientWidth;
  if (!spec || !W) return;
  if (spec.weeks) return drawWeeks(el, spec, W);
  if (spec.days) return drawDays(el, spec, W);
  const { points, format } = spec;
  const H = 190, L = 48, R = 12, T = 12, B = 26;
  const values = points.map((p) => p.value);
  let lo = Math.min(...values), hi = Math.max(...values);
  if (hi === lo) { lo = Math.max(0, lo - Math.max(1, lo * 0.1)); hi += Math.max(1, hi * 0.1); }
  const ys = ticks(lo, hi).filter((v) => v >= 0);
  [lo, hi] = [ys[0], ys.at(-1)];
  const first = points[0].date;
  const span = daysBetween(first, points.at(-1).date);
  const x = (p) => (span ? L + 8 + (daysBetween(first, p.date) / span) * (W - L - R - 16) : (L + W - R) / 2);
  const y = (v) => H - B - ((v - lo) / (hi - lo)) * (H - T - B);
  const day = (key) => esc(parts(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const dots = points.length <= 40 ? points : [];
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">
    ${ys.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${esc(format(v))}</text>`).join('')}
    <text x="${span ? L : (L + W - R) / 2}" y="${H - 6}" text-anchor="${span ? 'start' : 'middle'}">${day(first)}</text>${span ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${day(points.at(-1).date)}</text>` : ''}
    <polyline class="line" points="${points.map((p) => `${x(p)},${y(p.value)}`).join(' ')}"/>
    ${dots.map((p) => `<circle class="dot" cx="${x(p)}" cy="${y(p.value)}" r="4.5"/>`).join('')}
    <line class="cross" y1="${T}" y2="${H - B}" hidden/></svg><div class="tip" role="status" hidden></div>`;

  const list = points;
  const tip = el.querySelector('.tip'), cross = el.querySelector('.cross');
  let at = list.length;
  const show = (i) => {
    at = i;
    const p = list[i];
    tip.hidden = false;
    cross.removeAttribute('hidden');
    cross.setAttribute('x1', x(p)); cross.setAttribute('x2', x(p));
    tip.replaceChildren(Object.assign(document.createElement('strong'), { textContent: p.text ?? format(p.value) }), shortDate(p.date));
    tip.style.left = `${Math.max(0, Math.min(W - tip.offsetWidth, x(p) - tip.offsetWidth / 2))}px`;
  };
  const hide = () => { tip.hidden = true; cross.setAttribute('hidden', ''); };
  el.onpointermove = el.onpointerdown = (e) => {
    const box = el.getBoundingClientRect();
    const px = e.clientX - box.left, py = e.clientY - box.top;
    let best = 0, near = Infinity;
    list.forEach((p, i) => { const d = Math.abs(x(p) - px) * 3 + Math.abs(y(p.value) - py); if (d < near) { near = d; best = i; } });
    show(best);
  };
  el.onpointerleave = (e) => e.pointerType === 'mouse' && hide();
  el.onblur = hide;
  el.onkeydown = (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    show(Math.max(0, Math.min(list.length - 1, at + move)));
  };
}

// --- The last 12 weeks: tap or drag to choose one ---
// weeks: [{ start, value, text }]; onPick(index) runs when another week is chosen.
export function weekChart(id, { weeks, chosen, format, label, onPick }) {
  charts.set(id, { weeks, chosen, format, onPick });
  return h`<div class="plot weeks" id="chart-${id}" data-chart="${id}" tabindex="0" role="slider" aria-label="${label}. Choose a week" aria-valuemin="1" aria-valuemax="${weeks.length}" aria-valuenow="${chosen + 1}" aria-valuetext="${weeks[chosen].text}"></div>`;
}

function drawWeeks(el, spec, W) {
  const { weeks, chosen, format } = spec;
  const H = 210, L = 10, R = 66, T = 14, B = 30;
  const max = Math.max(...weeks.map((w) => w.value));
  const ys = max > 0 ? ticks(0, max).filter((v, i, all) => i === 0 || all[i - 1] < max) : [0];
  const top = ys.at(-1) || 1;
  const x = (i) => L + (i / (weeks.length - 1)) * (W - L - R);
  const y = (v) => H - B - (v / top) * (H - T - B);
  const line = weeks.map((w, i) => `${x(i)},${y(w.value)}`).join(' ');
  // Name each month under the first week that reaches into it.
  const month = (w) => addDays(w.start, 6).slice(0, 7);
  const months = weeks.map((w, i) => (i > 0 && month(w) !== month(weeks[i - 1]) ? `<text x="${Math.min(x(i), W - R)}" y="${H - 6}" text-anchor="middle">${esc(parts(`${month(w)}-01`).toLocaleDateString('en-GB', { month: 'short' }).toUpperCase())}</text>` : '')).join('');
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop class="fade-top" offset="0"/><stop class="fade-end" offset="1"/></linearGradient></defs>
    ${ys.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${W}" y="${y(v) + 4}" text-anchor="end">${esc(format(v))}</text>`).join('')}${months}
    <polygon fill="url(#fade)" points="${x(0)},${y(0)} ${line} ${x(weeks.length - 1)},${y(0)}"/>
    <line class="marker" x1="${x(chosen)}" x2="${x(chosen)}" y1="${T}" y2="${H - B}"/><polyline class="line" points="${line}"/>
    <circle class="halo" cx="${x(chosen)}" cy="${y(weeks[chosen].value)}" r="11"/>
    ${weeks.map((w, i) => `<circle class="${i === chosen ? 'dot' : 'dot hollow'}" cx="${x(i)}" cy="${y(w.value)}" r="4.5"/>`).join('')}</svg>`;
  const pick = (i) => {
    const next = Math.max(0, Math.min(weeks.length - 1, i));
    if (next === spec.chosen) return;
    spec.chosen = next;
    el.setAttribute('aria-valuenow', next + 1);
    el.setAttribute('aria-valuetext', weeks[next].text);
    drawWeeks(el, spec, W);
    spec.onPick(next);
  };
  el.onpointerdown = el.onpointermove = (e) => {
    if (e.type === 'pointermove' && !e.buttons) return;
    pick(Math.round(((e.clientX - el.getBoundingClientRect().left - L) / (W - L - R)) * (weeks.length - 1)));
  };
  el.onkeydown = (e) => {
    const move = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    pick(spec.chosen + move);
  };
}

// --- One week as seven bars: tap one to choose that day ---
// days: [{ date, value, text }]; target is optional.
export function dayChart(id, { days, chosen, target, format, label, onPick }) {
  charts.set(id, { days, chosen, target, format, onPick });
  return h`<div class="plot days" id="chart-${id}" data-chart="${id}" tabindex="0" role="slider" aria-label="${label}. Choose a day" aria-valuemin="1" aria-valuemax="7" aria-valuenow="${chosen + 1}" aria-valuetext="${days[chosen].text}"></div>`;
}

function drawDays(el, spec, W) {
  const { days, chosen, target, format } = spec;
  const H = 200, R = 50, T = 12, B = 28;
  const max = Math.max(...days.map((d) => d.value), target ?? 0, 100);
  const ys = ticks(0, max).filter((v, i, all) => i === 0 || all[i - 1] < max);
  const y = (v) => H - B - (v / ys.at(-1)) * (H - T - B);
  const slot = (W - R) / 7, bar = Math.min(32, slot * 0.68);
  // Rounded at the top only, so each bar sits flat on the baseline.
  const shape = (i, v) => {
    const x = i * slot + (slot - bar) / 2, top = y(v), r = Math.min(5, H - B - top);
    return `M${x} ${H - B}V${top + r}q0 ${-r} ${r} ${-r}H${x + bar - r}q${r} 0 ${r} ${r}V${H - B}Z`;
  };
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">
    ${ys.map((v) => `<line class="grid" x1="0" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${W}" y="${y(v) + 4}" text-anchor="end">${esc(format(v))}</text>`).join('')}
    ${days.map((d, i) => `${d.value > 0 ? `<path class="day-bar${i === chosen ? ' chosen' : ''}" d="${shape(i, d.value)}"/>` : ''}<text class="${i === chosen ? 'chosen' : ''}" x="${(i + 0.5) * slot}" y="${H - 8}" text-anchor="middle">${esc(parts(d.date).toLocaleDateString('en-GB', { weekday: 'short' }))}</text>`).join('')}
    ${target ? `<line class="target" x1="0" x2="${W - R}" y1="${y(target)}" y2="${y(target)}"/>` : ''}</svg>`;
  const pick = (i) => {
    const next = Math.max(0, Math.min(6, i));
    if (next === spec.chosen) return;
    spec.chosen = next;
    el.setAttribute('aria-valuenow', next + 1);
    el.setAttribute('aria-valuetext', days[next].text);
    drawDays(el, spec, W);
    spec.onPick(next);
  };
  el.onpointerdown = el.onpointermove = (e) => {
    if (e.type === 'pointermove' && !e.buttons) return;
    pick(Math.floor((e.clientX - el.getBoundingClientRect().left) / slot));
  };
  el.onkeydown = (e) => {
    const move = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    pick(spec.chosen + move);
  };
}

const resizer = new ResizeObserver((entries) => entries.forEach((e) => draw(e.target)));
export function drawCharts() {
  resizer.disconnect();
  for (const el of document.querySelectorAll('.plot')) resizer.observe(el);
}
