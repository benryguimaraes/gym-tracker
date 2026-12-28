// Keeps a copy of the app on the phone, so it opens without signal.
// VERSION must change whenever a file does: `npm run stamp` sets it, and `npm test` checks it.
const VERSION = '7f32fc068e4d';
const FILES = [
  './', 'styles.css', 'app.js', 'ui.js', 'logic.js', 'store.js', 'exercises.js', 'foods.js', 'tutorials.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-700-normal.woff2',
];
// Two drawings per exercise.
const DRAWINGS = `
  ab-wheel-rollout back-squat barbell-bench-press barbell-curl barbell-overhead-press barbell-row bench-dip bulgarian-split-squat cable-crunch
  cable-curl cable-fly cable-kickback cable-lateral-raise chest-dip chin-up close-grip-bench-press deadlift dumbbell-bench-press dumbbell-curl
  dumbbell-lateral-raise face-pull front-squat glute-bridge goblet-squat hack-squat hammer-curl hanging-leg-raise hip-abduction-machine hip-thrust
  incline-barbell-bench-press incline-dumbbell-press lat-pulldown leg-extension leg-press lying-leg-curl machine-chest-press machine-shoulder-press
  overhead-triceps-extension pec-deck plank preacher-curl pull-up push-up rear-delt-fly romanian-deadlift russian-twist seated-cable-row
  seated-calf-raise seated-dumbbell-shoulder-press seated-leg-curl shrug single-arm-dumbbell-row skull-crusher standing-calf-raise straight-arm-pulldown
  t-bar-row triceps-pushdown walking-lunge
`.trim().split(/\s+/).flatMap((id) => [`img/${id}-1.webp`, `img/${id}-2.webp`]);
const PREFIX = 'gym-tracker-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll([...FILES, ...DRAWINGS].map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  // Other sites on the same github.io address have their own caches: only clear ours.
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(event.request, { ignoreSearch: true }))
    .then((hit) => hit ?? fetch(event.request)));
});
