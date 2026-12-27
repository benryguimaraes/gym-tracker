const $ = (id) => document.getElementById(id);
const DRAFT = 'gym.timer';
let publicKey;
let timer = null; // { id, endsAt, length } in this phone's clock

class ApiError extends Error {
  constructor(code) { super(code); this.code = code; }
}

async function api(path, body) {
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new ApiError('offline');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? 'server');
  return data;
}

const explain = (err) => ({
  offline: "Can't reach the server. Check your signal and try again.",
  wrong: "That passphrase isn't right.",
  locked: 'Too many attempts. Try again in 15 minutes.',
  no_passphrase: 'Setup isn’t finished: add a secret named PASSPHRASE with at least 12 characters in Cloudflare.',
  not_subscribed: 'This phone isn’t registered for alerts. Close and reopen the app, then try again.',
}[err.code] ?? 'Something went wrong. Try again.');

function show(id) {
  for (const main of document.querySelectorAll('main')) main.hidden = main.id !== id;
}

// --- Start-up ---

async function start() {
  try {
    const status = await api('status');
    publicKey = status.publicKey;
    show('timer');
    renderAlerts(status.alerts);
    restoreTimer(status);
    await checkNotifications();
  } catch (err) {
    if (err.code === 'login') return show('login');
    show('loading');
    $('loading-text').textContent = explain(err);
  }
}

$('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.target.querySelector('button');
  $('login-problem').textContent = '';
  button.disabled = true;
  try {
    await api('login', { passphrase: $('passphrase').value });
    $('passphrase').value = '';
    await start();
  } catch (err) {
    $('login-problem').textContent = explain(err);
  } finally {
    button.disabled = false;
  }
});

$('logout').addEventListener('click', async () => {
  try {
    await api('logout', {});
    show('login');
  } catch (err) {
    $('timer-problem').textContent = explain(err);
  }
});

// --- Notifications ---

function setup(title, text, canAllow = false) {
  $('setup').hidden = false;
  $('ready').hidden = true;
  $('setup-title').textContent = title;
  $('setup-text').textContent = text;
  $('allow').hidden = !canAllow;
}

async function checkNotifications() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    return setup('Add this app to your home screen',
      'In Safari, tap Share, then Add to Home Screen. Open Gym from there and sign in again. This needs iOS 16.4 or later.');
  }
  if (Notification.permission === 'denied') {
    return setup('Notifications are off',
      'On your iPhone, open Settings, then Notifications, then Gym. Turn on Allow Notifications, Lock Screen, Banners and Sounds, then reopen this app.');
  }
  if (Notification.permission === 'default') {
    return setup('Turn on rest alerts',
      'They appear on your lock screen, or as a banner while you use the phone.', true);
  }
  try {
    await subscribe();
    $('setup').hidden = true;
    $('ready').hidden = false;
  } catch {
    setup('Couldn’t register for alerts', 'Check your signal, then try again.', true);
  }
}

async function subscribe() {
  await navigator.serviceWorker.register('/sw.js');
  const { pushManager } = await navigator.serviceWorker.ready;
  const key = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  let sub = await pushManager.getSubscription();
  const current = sub?.options.applicationServerKey;
  if (current && String(new Uint8Array(current)) !== String(key)) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await api('subscribe', sub.toJSON());
}

$('allow').addEventListener('click', async () => {
  $('allow').disabled = true;
  try {
    // Must come straight from the tap, or iOS ignores it.
    await Notification.requestPermission();
    await checkNotifications();
  } finally {
    $('allow').disabled = false;
  }
});

// --- Timer ---

const chosenLength = () => Number(document.querySelector('[name=length]:checked').value);
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function setTimer(next) {
  timer = next;
  try {
    if (next) localStorage.setItem(DRAFT, JSON.stringify(next));
    else localStorage.removeItem(DRAFT);
  } catch { /* the countdown still works without it */ }
  draw();
}

function restoreTimer({ timer: booked, now }) {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(DRAFT)); } catch { /* none */ }
  if (booked) {
    const left = booked.endsAt - now;
    setTimer({ id: booked.id, endsAt: Date.now() + left, length: saved?.id === booked.id ? saved.length : Math.ceil(left / 1000) });
  } else {
    setTimer(null);
  }
}

function draw() {
  const left = timer ? Math.max(0, timer.endsAt - Date.now()) : 0;
  const done = Boolean(timer) && left === 0;
  const running = Boolean(timer) && !done;
  const note = running ? 'Resting' : done ? "Rest's up" : 'Ready';
  $('clock').textContent = mmss(running ? Math.ceil(left / 1000) : done ? 0 : chosenLength());
  if ($('clock-note').textContent !== note) $('clock-note').textContent = note;
  $('ring').style.strokeDashoffset = running ? 101 - (left / (timer.length * 1000)) * 101 : done ? 101 : 0;
  $('plate').classList.toggle('done', done);
  $('go').textContent = running ? 'Skip rest' : 'Start rest';
  $('go').classList.toggle('stop', running);
  $('lengths').disabled = running;
  if (done && !timer.refreshed) {
    timer.refreshed = true;
    setTimeout(refreshAlerts, 2500);
  }
}
setInterval(() => timer && draw(), 200);

$('lengths').addEventListener('change', () => setTimer(null));

$('go').addEventListener('click', async () => {
  $('timer-problem').textContent = '';
  const running = timer && timer.endsAt > Date.now();
  const previous = timer;
  $('go').disabled = true;
  try {
    if (running) {
      await api('timer/cancel', { id: timer.id });
      setTimer(null);
    } else {
      const length = chosenLength();
      const next = { id: crypto.randomUUID(), endsAt: Date.now() + length * 1000, length };
      setTimer(next);
      await api('timer', { id: next.id, ms: Math.max(0, next.endsAt - Date.now()), text: 'Time for your next set' });
    }
  } catch (err) {
    // Never show a countdown whose alert may not have been booked.
    if (!running) setTimer(null);
    else setTimer(previous);
    $('timer-problem').textContent = explain(err);
    if (err.code === 'login') show('login');
  } finally {
    $('go').disabled = false;
  }
});

// --- Alert log ---

async function refreshAlerts() {
  try { renderAlerts((await api('status')).alerts); } catch { /* shown next time */ }
}

function renderAlerts(alerts) {
  const rows = alerts.map(({ due, sent, result }) => {
    const li = document.createElement('li');
    const time = document.createElement('span');
    const detail = document.createElement('span');
    time.textContent = new Date(due).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    detail.textContent = result === 'ok' ? `Sent ${((sent - due) / 1000).toFixed(1)} s after zero` : `Not sent: ${result}`;
    li.append(time, detail);
    return li;
  });
  if (!rows.length) {
    const li = document.createElement('li');
    li.textContent = 'None yet.';
    rows.push(li);
  }
  $('alerts').replaceChildren(...rows);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  draw();
  if (!$('timer').hidden) refreshAlerts();
  else if (!$('loading').hidden) start();
});

start();
