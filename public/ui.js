// Drawing helpers: safe HTML templates, icons and charts.
import { daysBetween, fmt } from './logic.js';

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
  coach: svg('<path d="M4 5h16v11H10l-4 4v-4H4z"/>'),
  settings: svg('<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  next: svg('<path d="M9 5l7 7-7 7"/>'),
  tick: svg('<path d="M5 13l4 4L19 7"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  up: svg('<path d="M6 15l6-6 6 6"/>'),
  down: svg('<path d="M6 9l6 6 6-6"/>'),
};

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
// points: [{ date, value, text }]; marks (optional): [{ date, value, good, text }] drawn as filled or hollow dots.

const charts = new Map();
export const clearCharts = () => charts.clear();

export function chart(id, { title, points, marks, format = fmt, note, target, head = 'Value' }) {
  if (!points.length) return '';
  charts.set(id, { points, marks, format, target });
  const last = points.at(-1);
  return h`<figure class="chart">
    <figcaption>${title}<strong>${last.text ?? format(last.value)}</strong></figcaption>
    <div class="plot" id="chart-${id}" data-chart="${id}" tabindex="0" role="img" aria-label="${title}. ${points.length} points, latest ${last.text ?? format(last.value)}. Use the arrow keys to read each point."></div>
    ${note && h`<p class="small">${note}</p>`}
    <details><summary>Show as table</summary><table><thead><tr><th>Date</th><th>${head}</th></tr></thead>
      <tbody>${[...(marks ?? points)].reverse().slice(0, 60).map((p) => h`<tr><td>${shortDate(p.date)}</td><td>${p.text ?? format(p.value)}</td></tr>`)}</tbody></table></details>
  </figure>`;
}

const parts = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
export const shortDate = (key) => parts(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const longDate = (key) => parts(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const monthName = (key) => parts(key).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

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
  const { points, marks, format, target } = spec;
  const H = 190, L = 48, R = 12, T = 12, B = 26;
  const values = [...points, ...(marks ?? [])].map((p) => p.value).concat(target ?? []);
  let lo = Math.min(...values), hi = Math.max(...values);
  if (hi === lo) { lo = Math.max(0, lo - Math.max(1, lo * 0.1)); hi += Math.max(1, hi * 0.1); }
  const ys = ticks(lo, hi).filter((v) => v >= 0);
  [lo, hi] = [ys[0], ys.at(-1)];
  const first = points[0].date;
  const span = daysBetween(first, points.at(-1).date);
  const x = (p) => (span ? L + 8 + (daysBetween(first, p.date) / span) * (W - L - R - 16) : (L + W - R) / 2);
  const y = (v) => H - B - ((v - lo) / (hi - lo)) * (H - T - B);
  const day = (key) => esc(parts(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const dots = marks ?? (points.length <= 40 ? points.map((p) => ({ ...p, good: true })) : []);
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">
    ${ys.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${esc(format(v))}</text>`).join('')}
    ${target ? `<line class="target" x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}"/>` : ''}
    <text x="${span ? L : (L + W - R) / 2}" y="${H - 6}" text-anchor="${span ? 'start' : 'middle'}">${day(first)}</text>${span ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${day(points.at(-1).date)}</text>` : ''}
    <polyline class="line" points="${points.map((p) => `${x(p)},${y(p.value)}`).join(' ')}"/>
    ${dots.map((p) => `<circle class="${p.good ? 'dot' : 'dot hollow'}" cx="${x(p)}" cy="${y(p.value)}" r="4.5"/>`).join('')}
    <line class="cross" y1="${T}" y2="${H - B}" hidden/></svg><div class="tip" role="status" hidden></div>`;

  const list = marks ?? points;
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

const resizer = new ResizeObserver((entries) => entries.forEach((e) => draw(e.target)));
export function drawCharts() {
  resizer.disconnect();
  for (const el of document.querySelectorAll('.plot')) resizer.observe(el);
}
