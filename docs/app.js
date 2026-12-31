import * as L from './logic.js';
import { GROUPS, mergeExercises } from './exercises.js';
import * as store from './store.js';
import { COOKING, FOODS, SERVES, estimate, findFoods, foodOf, grams, indexNames, lists, loadLists, nameOf, quantity, readRow, searchList, step } from './foods.js';
import { household, isContainer } from './sizes.js';
import { COMMON_MEALS, closeMeals, findMeals } from './meals.js';
import { TUTORIALS } from './tutorials.js';
import { barbell, chart, clearCharts, dayChart, drawCharts, h, icons, logo, longDate, shortDate, weekChart, weekRange } from './ui.js';

const $ = (id) => document.getElementById(id);
const LIVE = 'gym.live';
const today = () => L.dateKey(new Date());

// Everything on screen that isn't saved yet.
const S = {
  stack: [{ name: 'home' }],
  live: store.local.get(LIVE), // the workout in progress, also kept in this browser
  form: null, // the past workout, routine, meal... being edited
  picker: null, // { search, foods } while choosing an exercise, food or sauce
  foodDay: null, foodWeek: null, foodPick: null, week: null, kind: 'gym', part: 'week', howSearch: '',
};
let problem = '';
let drawn = '';
let armed = null; // a destructive button waiting for its second tap

const screen = () => S.stack.at(-1);
const setS = (change) => { Object.assign(S, change); render(); };

function go(name, extra = {}) {
  problem = '';
  S.stack.push({ name, ...extra });
  render();
  scrollTo(0, 0);
}
function back() {
  problem = '';
  S.picker = null;
  const left = S.stack.length > 1 ? S.stack.pop() : {};
  if (left.under) Object.assign(S, left.under); // return to what was being edited
  render();
  scrollTo(0, 0);
}
function tab(name) {
  problem = '';
  S.stack = [{ name }];
  S.form = S.picker = null;
  render();
  scrollTo(0, 0);
}

// --- Shared data ---

let cache = {};
const memo = (key, make) => (cache[key] ??= make());
const sessions = () => memo('sessions', () => store.all('sessions').sort((a, b) => L.byTime(b, a)));
const exercises = () => memo('exercises', () => mergeExercises(store.all('exercises')));
// Foods added, edited or deleted here. An edited food keeps the id of the one it replaces: a FOODS id, or 'products:Its Original Name'.
const myFoods = () => memo('foods', () => new Map(store.all('foods').map((f) => [f.id, f])));
const isListed = (id) => /^(foods|products):/.test(id);
const recs = () => memo('records', () => L.records(sessions()));
const streaks = () => memo('streaks', () => L.streakNews(sessions()));
const meals = () => memo('meals', () => store.all('meals'));
const measurements = () => memo('measurements', () => store.all('measurements').sort(L.byTime));
const routines = () => memo('routines', () => store.all('routines').sort((a, b) => a.name.localeCompare(b.name)));
const exName = (id, fallback) => exercises().get(id)?.name ?? fallback ?? 'Exercise';
const goal = () => store.setting('goal', 'muscle');
const bodyWeight = () => measurements().filter((m) => m.kg).at(-1)?.kg ?? null;
const target = () => store.setting('targets', null) ?? L.targets(goal(), bodyWeight());
const unit = (kind) => store.setting('units', {})[kind] ?? L.UNITS[kind][0];
const profile = () => store.setting('profile', null) ?? {};
const burned = (s) => memo('burned', () => new Map(sessions().map((x) => [x.id, L.burned(x, measurements(), profile())]))).get(s.id);
const kcalText = (n) => `${L.fmt(Math.round(n / 5) * 5, 0)} kcal`;
const loading = () => store.status.phase === 'loading';
const none = (text) => h`<p class="empty">${loading() ? 'Loading your data…' : text}</p>`;

function recordText({ ex, kind, value, reps }) {
  const what = {
    weight: () => `${L.fmt(value, 2)} kg × ${reps}`, reps: () => `${value} reps`, time: () => L.clock(value),
    distance: () => `${L.fmt(value, 2)} km`, pace: () => `${L.clock(value)} /km`,
  }[kind]();
  return `${exName(ex)}: ${what}`;
}

function sessionLine(s) {
  const t = L.sessionTotals(s);
  return [
    longDate(s.date), s.minutes && `${s.minutes} min`, t.sets && `${t.sets} set${t.sets === 1 ? '' : 's'}`,
    t.kg && `${L.fmt(t.kg, 0)} kg lifted`, t.km && `${L.fmt(t.km, 2)} km`, !t.km && !t.sets && t.sec && L.clock(t.sec), burned(s)?.total >= 5 && `about ${kcalText(burned(s).total)} burned`,
  ].filter(Boolean).join(' · ');
}

const sessionList = (list) => h`<ul class="list">${list.map((s) => h`<li><button class="item" data-do="editSession" data-arg="${s.id}">
  <strong>${s.name}</strong><span class="small">${sessionLine(s)}</span>${(recs().news[s.id] ?? []).map((r) => h`<span class="record">New record: ${recordText(r)}</span>`)}
</button></li>`)}</ul>`;

const header = (title, right = '') => h`<div class="head">${S.stack.length > 1 && h`<button class="square" data-do="back" aria-label="Back">${icons.back}</button>`}<h1>${title}</h1>${right}</div>`;
const field = (label, key, value, attrs = '') => h`<label>${label}<input id="f-${key}" data-in="${key}" value="${value ?? ''}" ${attrs === 'num' ? h`inputmode="decimal" autocomplete="off"` : attrs === 'date' ? h`type="date" max="${today()}"` : h`maxlength="80" autocomplete="off"`}></label>`;
const issue = () => problem && h`<p class="problem" role="alert">${problem}</p>`;
const segments = (action, options, chosen) => h`<div class="segments">${options.map(([id, name]) => h`<button data-do="${action}" data-arg="${id}" aria-pressed="${id === chosen}">${name}</button>`)}</div>`;
const confirmButton = (action, label, arg = '') => h`<button class="danger" data-do="${action}" data-arg="${arg}">${armed === action + arg ? 'Tap again to confirm' : label}</button>`;

function meter(name, value, goalValue, suffix) {
  return h`<div class="meter"><div><span>${name}</span><strong class="num">${L.fmt(value, 0)}${goalValue ? ` of ${L.fmt(goalValue, 0)}` : ''} ${suffix}</strong></div>
    ${goalValue && h`<div class="track"><i data-width="${Math.min(100, (value / goalValue) * 100)}"></i></div>`}</div>`;
}

// On iPhone, a Safari tab and the home screen app keep separate data, so start from the home screen.
const installCard = () => navigator.standalone === false && h`<section class="card"><h2>Add this to your home screen first</h2>
  <p>In Safari, tap Share, then Add to Home Screen, and open Gym from there. Workouts logged in this tab won’t appear in the app.</p></section>`;

function backupCard() {
  if (sessions().length < 3) return '';
  const last = store.setting('backup', null);
  const days = L.daysBetween(last ?? sessions().at(-1).date, today());
  return days >= 14 && h`<section class="card"><h2>${last ? `Last backup: ${days} days ago` : 'Back up your workouts'}</h2>
    <p>Your data is only on this phone. Keep a copy in Files or iCloud Drive.</p><button class="second" data-do="backup">Back up now</button></section>`;
}

// --- Screens ---

const screens = {
  home() {
    const from = L.weekStart(today());
    const week = sessions().filter((s) => s.date >= from && s.date <= today()).reverse();
    const food = L.dayTotals(meals(), today());
    const aim = target();
    return h`${header(h`${logo}Gym tracker`, h`<button class="square" data-do="go" data-arg="settings" aria-label="Settings">${icons.settings}</button>`)}
      ${installCard()}${backupCard()}<section class="week"><p><span class="big">${week.length}</span> session${week.length === 1 ? '' : 's'} this week</p>
        ${barbell(week.map((s) => ({ weekday: L.weekday(s.date), cardio: s.items.length > 0 && s.items.every((i) => L.isCardio(i.type)) })))}
        <p class="key"><span>Strength</span><span class="cardio">Cardio</span></p></section>
      <button class="primary" data-do="${S.live ? 'resume' : 'startEmpty'}">${S.live ? `Continue ${S.live.name || 'workout'}` : 'Start workout'}</button>
      <h2>Food today</h2>
      ${meter('Calories', food.kcal, aim?.kcal, 'kcal')}${meter('Protein', food.protein, aim?.protein, 'g')}
      <h2>Recent sessions</h2>
      ${sessions().length ? sessionList(sessions().slice(0, 5)) : none('Your workouts will appear here.')}`;
  },

  log() {
    return h`${header('Log')}
      <div class="stack"><button class="primary" data-do="${S.live ? 'resume' : 'startEmpty'}">${S.live ? `Continue ${S.live.name || 'workout'}` : 'Start empty workout'}</button>
        <button class="second" data-do="addPast">Add a past workout or cardio</button></div>
      <h2>Routines</h2>
      ${routines().length ? h`<ul class="list">${routines().map((r) => h`<li class="row"><button class="item grow" data-do="editRoutine" data-arg="${r.id}"><strong>${r.name}</strong><span class="small">${r.items.map((i) => exName(i.ex, i.name)).join(', ')}</span></button>
        <button class="link" data-do="startRoutine" data-arg="${r.id}" aria-label="Start ${r.name}">Start</button></li>`)}</ul>` : none('Save a workout you repeat, such as Push Day, and start it with one tap.')}
      <div class="stack"><button class="second" data-do="newRoutine">New routine</button></div>
      <h2>All sessions</h2>
      ${sessions().length ? sessionList(sessions().slice(0, screen().more ?? 20)) : none('Nothing logged yet.')}
      ${sessions().length > (screen().more ?? 20) && h`<button class="link" data-do="more">Show more</button>`}`;
  },

  live() {
    const w = S.live;
    return h`${header(w.name || 'Workout')}<p class="small">Started ${new Date(w.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Tick each set as you finish it. Tap a set number to mark it as a warm-up.</p>
      ${w.items.map((item, i) => exerciseCard(item, i, true))}${issue()}
      <div class="stack"><button class="second" data-do="pick">Add exercise</button>${confirmButton('discard', 'Discard workout')}</div>
      <div class="actions"><div><button class="primary" data-do="finish">Finish workout</button></div></div>`;
  },

  finish() {
    const w = S.live;
    const undone = w.items.reduce((n, i) => n + (L.isCardio(i.type) ? !i.done : i.sets.filter((s) => !s.done).length), 0);
    return h`${header('Finish')}
      ${undone > 0 && h`<p>${undone} entr${undone === 1 ? 'y isn’t' : 'ies aren’t'} ticked and won’t be saved. Go back to tick ${undone === 1 ? 'it' : 'them'}.</p>`}
      <div class="stack">${field('Name', 'name', w.name)}${field('Minutes', 'minutes', w.minutes, 'num')}<label>Note<textarea id="f-note" data-in="note" maxlength="1000">${w.note ?? ''}</textarea></label></div>${issue()}
      <div class="actions"><div><button class="primary" data-do="saveLive">Save workout</button></div></div>`;
  },

  past() {
    const w = S.form;
    return h`${header(w.saved ? 'Edit workout' : 'Past workout')}
      <div class="stack">${field('Name', 'name', w.name)}<div class="fields">${field('Date', 'date', w.date, 'date')}${field('Minutes', 'minutes', w.minutes, 'num')}</div></div>
      ${w.items.map((item, i) => exerciseCard(item, i, false))}
      <div class="stack"><button class="second" data-do="pick">Add exercise or cardio</button>
        <label>Note<textarea id="f-note" data-in="note" maxlength="1000">${w.note ?? ''}</textarea></label>${w.saved && confirmButton('deleteSession', 'Delete workout')}</div>${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="savePast">Save</button></div></div>`;
  },

  routine() {
    const r = S.form;
    return h`${header(r.saved ? 'Edit routine' : 'New routine')}<div class="stack">${field('Name', 'name', r.name)}</div>
      <ul class="list">${r.items.map((item, i) => h`<li><div class="row"><h3 class="grow">${exName(item.ex, item.name)}</h3>${moveButtons(i, r.items.length)}</div>
        ${!L.isCardio(item.type) && h`<div class="row"><span class="grow">Sets</span><button class="square" data-do="setsLess" data-arg="${i}" aria-label="Fewer sets">−</button><strong class="num">${item.sets}</strong><button class="square" data-do="setsMore" data-arg="${i}" aria-label="More sets">+</button></div>`}</li>`)}</ul>
      <div class="stack"><button class="second" data-do="pick">Add exercise</button>${r.saved && confirmButton('deleteRoutine', 'Delete routine')}</div>${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveRoutine">Save</button></div></div>`;
  },

  food() {
    const date = S.foodDay ?? today();
    const list = meals().filter((m) => m.date === date).sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
    const t = L.dayTotals(list, date);
    const aim = target();
    const saved = store.all('savedMeals').sort((a, b) => a.name.localeCompare(b.name));
    return h`${header('Food')}
      <div class="row"><button class="square" data-do="foodDay" data-arg="${L.addDays(date, -1)}" aria-label="Previous day">${icons.back}</button><strong class="grow" style="text-align:center">${date === today() ? 'Today' : longDate(date)}</strong>
        <button class="square" data-do="foodDay" data-arg="${L.addDays(date, 1)}" aria-label="Next day" ${date >= today() ? h`disabled` : ''}>${icons.next}</button></div>
      ${meter('Calories', t.kcal, aim?.kcal, 'kcal')}${meter('Protein', t.protein, aim?.protein, 'g')}
      <div class="stack"><button class="primary" data-do="newMeal">Add meal</button></div>
      ${list.length ? h`<ul class="list">${list.map((m) => h`<li><button class="item" data-do="editMeal" data-arg="${m.id}"><strong>${m.name}</strong><span class="small">${m.estimated ? 'About ' : ''}${L.fmt(m.kcal, 0)} kcal · ${L.fmt(m.protein, 0)} g protein</span></button></li>`)}</ul>` : none('No meals logged for this day.')}
      ${saved.length > 0 && h`<h2>Saved meals</h2><ul class="list">${saved.map((m) => h`<li class="row"><span class="item grow"><strong>${m.name}</strong><span class="small">${L.fmt(m.kcal, 0)} kcal · ${L.fmt(m.protein, 0)} g protein</span></span>
        <button class="link" data-do="quickMeal" data-arg="${m.id}" aria-label="Add ${m.name}">Add</button><button class="square" data-do="deleteSaved" data-arg="${m.id}" aria-label="Remove ${m.name} from saved meals">${icons.close}</button></li>`)}</ul>`}
      <h2>Daily targets</h2><p>${aim ? `${L.fmt(aim.kcal, 0)} kcal and ${L.fmt(aim.protein, 0)} g protein` : 'Log your body weight for a suggestion, or set your own.'}</p>
      <button class="link" data-do="editTargets">Change targets</button>${!bodyWeight() && h`<button class="link" data-do="newMeasure">Log body weight</button>`}`;
  },

  meal() {
    const m = S.form;
    const parts = m.parts.map((p, i) => ({ p, i }));
    const isSauce = ({ p }) => (foodOf(p)?.kind ?? p.kind) === 'extra';
    const list = (rows) => rows.length > 0 && h`<ul class="list">${rows.map(({ p, i }) => partRow(p, i))}</ul>`;
    return h`${header(m.saved ? 'Edit meal' : 'Add meal')}
      ${segments('mealMode', [['', 'Estimate for me'], ['manual', 'I know the numbers']], m.manual ? 'manual' : '')}
      <div class="stack">${field(m.manual ? 'Meal name' : 'Meal name (optional)', 'name', m.name)}</div>
      ${m.manual ? h`<div class="fields">${field('Calories (kcal)', 'kcal', m.kcal, 'num')}${field('Protein (g)', 'protein', m.protein, 'num')}</div>` : h`
        <div class="stack"><button class="second" data-do="pickMeal">${m.parts.length ? 'Add another common meal' : 'Choose a common meal'}</button></div>
        <h2>Serve size</h2>${segments('serve', Object.entries(SERVES).map(([id, [name]]) => [id, name]), m.serve)}
        <p class="small">How big the pieces were, such as a small or large fillet. Tins, packs, cups, spoons and grams stay the same.</p>
        <h2>Ingredients</h2>${list(parts.filter((x) => !isSauce(x)))}
        <div class="stack"><button class="second" data-do="pickFood" data-arg="food">Add ingredient</button></div>
        <h2>Sauces, oils and herbs</h2>${list(parts.filter(isSauce))}
        <div class="stack"><button class="second" data-do="pickFood" data-arg="extra">Add sauce, oil or herb</button></div>
        <h2>How it was cooked</h2><label>Main cooking method<select id="f-cook" data-do="cook">${Object.entries(COOKING).map(([id, [name]]) => h`<option value="${id}" ${id === m.cook ? h`selected` : ''}>${name}</option>`)}</select></label>
        <p class="small">Allows for the oil this usually adds. If you add oil or butter above, that’s counted instead, except for deep frying.</p>
        <section class="estimate" id="estimate" role="status">${estimateText()}</section>`}
      <div class="stack"><label class="check"><input type="checkbox" id="f-keep" data-in="keep" ${m.keep ? h`checked` : ''}>Save for quick adding</label>${m.saved && confirmButton('deleteMeal', 'Delete meal')}</div>${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveMeal">Save</button></div></div>`;
  },

  targets() {
    const f = S.form;
    const tip = L.targets(goal(), bodyWeight());
    return h`${header('Daily targets')}<div class="stack">${field('Calories (kcal)', 'kcal', f.kcal, 'num')}${field('Protein (g)', 'protein', f.protein, 'num')}</div>
      ${tip ? h`<p class="small">Suggested for ${L.GOALS[goal()].name.toLowerCase()} at ${L.fmt(bodyWeight())} kg: ${L.fmt(tip.kcal, 0)} kcal and ${tip.protein} g protein. It’s a rough guide from body weight alone.</p><button class="link" data-do="suggestedTargets">Use suggestion</button>` : ''}${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveTargets">Save</button></div></div>`;
  },

  progress() {
    const tabs = [['week', 'Progress', icons.week], ['activities', 'Activities', icons.activities]];
    return h`<div class="toptabs">${tabs.map(([id, name, icon]) => h`<button data-do="part" data-arg="${id}" aria-pressed="${S.part === id}">${icon}${name}</button>`)}</div>
      ${S.part === 'week' ? h`${weekCard()}${foodCard()}` : activities()}`;
  },

  body() {
    const list = measurements();
    const { cm, born, sex } = profile();
    const about = [cm && heightText(cm), born && `born ${born}`, sex].filter(Boolean).join(' · ');
    return h`${header('Your body')}
      <ul class="list"><li><button class="item" data-do="editProfile"><strong>${cm ? 'Height' : 'Add your height'}</strong><span class="small">${about || 'Used to estimate calories burned.'}</span></button></li></ul>
      <div class="stack"><button class="primary" data-do="newMeasure">Add measurement</button></div>${!list.length && none('Track body weight, waist and more over time.')}
      ${MEASURES.map(([key, name, kind]) => chart(key, { title: name, head: name, points: list.filter((m) => measured(m, key)).map((m) => ({ date: m.date, value: measured(m, key), text: `${L.fmt(measured(m, key))} ${L.UNITS[kind][0]}` })) }))}
      ${list.length > 0 && h`<h2>Entries</h2><ul class="list">${[...list].reverse().slice(0, 30).map((m) => h`<li><button class="item" data-do="editMeasure" data-arg="${m.id}"><strong>${shortDate(m.date)}</strong><span class="small">${MEASURES.filter(([k]) => measured(m, k)).map(([k, name, kind]) => `${name} ${L.fmt(measured(m, k))} ${L.UNITS[kind][0]}`).join(' · ')}</span></button></li>`)}</ul>`}`;
  },

  profile() {
    const f = S.form;
    const toggle = (action, u) => h`<button class="unit" data-do="${action}" aria-label="Unit: ${u}. Change">${u}</button>`;
    const box = (key, label, value) => h`<input id="f-${key}" data-in="${key}" inputmode="decimal" autocomplete="off" aria-label="${label}" value="${value}">`;
    return h`${header('Height and weight')}<div class="stack">
      <div><strong>Height</strong><span class="with-unit">${f.unit === 'cm' ? box('cm', 'Height in centimetres', f.cm) : h`${box('ft', 'Feet', f.ft)}<span class="between">ft</span>${box('inches', 'Inches', f.inches)}<span class="between">in</span>`}${toggle('heightUnit', f.unit)}</span></div>
      ${f.weight ? h`<div><strong>Body weight</strong><span class="with-unit">${box('weight.v', 'Body weight', f.weight.v)}${toggle('profileWeightUnit', f.weight.u)}</span></div>` : h`<p>Body weight: ${L.fmt(bodyWeight())} kg. To update it, go back and tap Add measurement.</p>`}</div>
      <h2>For a closer estimate</h2><p class="small">Optional. These change how much energy your body uses. They stay on this phone.</p>
      <div class="fields">${field('Year you were born', 'born', f.born, 'num')}<label>Sex<select id="f-sex" data-in="sex">${[['', 'Not set'], ['female', 'Female'], ['male', 'Male']].map(([id, name]) => h`<option value="${id}" ${id === f.sex ? h`selected` : ''}>${name}</option>`)}</select></label></div>${issue()}
      <h2>How calories burned are worked out</h2>
      <p class="small">From your height and weight, how long you trained, and what you did. Cardio uses your speed when you log a distance. Lifting uses your time and number of sets. It includes what you’d burn at rest.</p>
      <p class="small">It’s a rough guide and can easily be 20 to 30% out. Suggested calorie targets already allow for regular training, so there’s no need to eat back what you burn.</p>
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveProfile">Save</button></div></div>`;
  },

  measure() {
    const f = S.form;
    const row = ([key, label, kind]) => h`<label>${label}<span class="with-unit"><input id="f-${key}" data-in="${key}" inputmode="decimal" autocomplete="off" value="${f[key]?.v ?? ''}"><button class="unit" type="button" data-do="measureUnit" data-arg="${key}" aria-label="Unit: ${f[key].u}. Change">${f[key].u}</button></span><span class="small" data-shown="${key}">${shown(f[key], kind)}</span></label>`;
    return h`${header(f.saved ? 'Edit measurement' : 'Measurement')}<div class="stack">${field('Date', 'date', f.date, 'date')}${MEASURES.map(row)}${f.saved && confirmButton('deleteMeasure', 'Delete')}</div>${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveMeasure">Save</button></div></div>`;
  },

  tutorials() {
    return h`${header('Tutorials')}<label>Search exercises<input id="how-search" data-in="howSearch" autocomplete="off" value="${S.howSearch}"></label>
      <div id="how-results">${tutorialList()}</div>`;
  },

  tutorial() {
    const { id } = screen();
    const how = TUTORIALS.get(id);
    return h`${header(exName(id))}
      <div class="steps">${[how.first, how.second].map((text, i) => h`<figure><img src="${how.pictures[i]}" width="460" height="460" alt="${exName(id)}, position ${i + 1}"><figcaption><b>${i + 1}</b><span>${text}</span></figcaption></figure>`)}</div>
      <h2>Tips</h2><ul class="tips">${how.tips.map((tip) => h`<li>${tip}</li>`)}</ul>
      <p class="small">General guidance, not medical advice. Stop if something hurts, and see a professional if it continues.</p>`;
  },

  settings() {
    return h`${header('Settings')}
      <h2>Your goal</h2>${segments('goal', Object.entries(L.GOALS).map(([id, g]) => [id, g.name]), goal())}
      <p class="small">${L.GOALS[goal()].note}. Aim for ${L.LOW} to ${L.HIGH} reps per set. Your goal also sets the suggested food targets.</p>
      <h2>Your body</h2><button class="second" data-do="go" data-arg="body">Height, weight and measurements</button>
      <h2>Rest between sets</h2>
      <label class="check"><input type="checkbox" id="f-rest" data-do="toggleRest" ${store.setting('rest', true) ? h`checked` : ''}>Show rest countdown between sets</label>
      <p class="small">Silent and on screen only, so your music and videos keep playing.</p>
      <h2>Your exercises</h2><button class="second" data-do="go" data-arg="exercises">Add, edit or delete exercises</button>
      <h2>Backup</h2><p>Everything is stored only on this phone. Deleting the app or losing the phone deletes it, so save a backup now and then, for example to iCloud Drive.</p>
      <p class="small">${store.setting('backup', null) ? `Last backup: ${shortDate(store.setting('backup'))}` : 'No backup yet.'}</p>
      <div class="stack"><button class="primary" data-do="backup">Back up my data</button><button class="second" data-do="chooseBackup">Restore from a backup</button></div>${issue()}
      <p class="small">Restoring adds to what’s here. It also reads files exported from the earlier version in Claude.</p>
      <h2>Credits</h2><p class="small">Exercise drawings adapted from <a href="https://github.com/everkinetic/data">Everkinetic</a> and <a href="https://github.com/bryllim/workout-guide">Workout Guide</a>, under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
      <p class="small">Everyday foods are based on the Australian Food Composition Database, Release 3, from <a href="https://www.foodstandards.gov.au/">Food Standards Australia New Zealand</a>. Supermarket products come from <a href="https://world.openfoodfacts.org/">Open Food Facts</a> contributors, under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</a>.</p>`;
  },

  exercises() {
    const list = [...exercises().values()];
    const shown = list.filter((e) => !e.hidden), gone = list.filter((e) => e.hidden);
    return h`${header('Exercises')}<p class="small">Tap an exercise to edit or delete it.</p><div class="stack"><button class="primary" data-do="newExercise">Add exercise</button></div>
      ${pickList(GROUPS, shown, 'editExercise')}
      ${gone.length > 0 && h`<h2>Deleted</h2><ul class="list">${gone.map((e) => h`<li class="row"><strong class="item grow">${e.name}</strong><button class="link" data-do="restoreExercise" data-arg="${e.id}" aria-label="Restore ${e.name}">Restore</button></li>`)}</ul>`}`;
  },

  exercise() {
    const f = S.form;
    const kinds = Object.entries(KINDS).filter(([id]) => !f.saved || sameKind(id, f.was) || !isUsed(f.id));
    return h`${header(f.saved ? 'Edit exercise' : 'New exercise')}<div class="stack">${field('Name', 'name', f.name)}
      <label>Group<select id="f-group" data-in="group">${GROUPS.map((g) => h`<option ${g === f.group ? h`selected` : ''}>${g}</option>`)}</select></label>
      <label>What to record<select id="f-type" data-in="type">${kinds.map(([id, name]) => h`<option value="${id}" ${id === f.type ? h`selected` : ''}>${name}</option>`)}</select></label>
      ${kinds.length < Object.keys(KINDS).length && h`<p class="small">You’ve logged this exercise, so only matching options are shown.</p>`}
      ${f.saved && h`${confirmButton('deleteExercise', 'Delete exercise')}<p class="small">Past workouts and routines keep a deleted exercise. You can restore it from Settings, under Your exercises.</p>`}</div>${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveExercise">Save</button></div></div>`;
  },

  ingredient() {
    const f = S.form;
    const sizes = Object.keys(f.units);
    return h`${header(f.saved ? 'Edit ingredient' : 'New ingredient')}<div class="stack">${field('Name', 'name', f.name)}</div>
      <h2>Per 100 g or 100 ml</h2><div class="fields">${field('Calories (kcal)', 'kcal', f.kcal, 'num')}${field('Protein (g)', 'protein', f.protein, 'num')}</div>
      <h2>Sizes</h2><p class="small">What each one weighs. Change these if yours are bigger or smaller, or leave them empty.</p><div class="fields">${sizes.map((u) => field(`1 ${u} (g or ml)`, `units.${u}`, f.units[u], 'num'))}</div>
      <div class="stack">${f.saved && h`${f.changed && h`<button class="second" data-do="resetIngredient">Undo my changes</button>`}${confirmButton('deleteIngredient', 'Delete ingredient')}
        <p class="small">Meals already logged stay the same. You can restore a deleted ingredient at the bottom of the ingredient list.</p>`}</div>${issue()}
      <div class="actions"><div><button class="second" data-do="back">Cancel</button><button class="primary" data-do="saveIngredient">Save</button></div></div>`;
  },
};

const KINDS = { weight: 'Weight and reps', body: 'Body weight and reps', time: 'Time held', cardio: 'Cardio: time and distance', cardiotime: 'Cardio: time only' };
// Past entries still make sense after switching between these, but not between, say, reps and distance.
const sameKind = (a, b) => a === b || [a, b].every((k) => k === 'weight' || k === 'body');
const isUsed = (id) => [...sessions(), ...routines(), S.live, ...S.stack.map((s) => s.under?.form)].some((w) => w?.items?.some((i) => i.ex === id));

const PICKERS = { exercise: 'Add exercise', food: 'Add ingredient', extra: 'Add sauce, oil or herb', meals: 'Common meals' };
const pickerList = () => (S.picker.meals ? mealResults() : S.picker.foods ? foodResults() : pickerResults());
function pickerScreen() {
  return h`<div class="head"><button class="square" data-do="closePicker" aria-label="Back">${icons.back}</button><h1>${PICKERS[S.picker.meals ? 'meals' : S.picker.foods ?? 'exercise']}</h1></div>
    <label>Search<input id="search" data-in="search" autocomplete="off" value="${S.picker.search}"></label><div id="results">${pickerList()}</div>`;
}
const pickList = (groups, list, action, edit) => groups.map((g) => {
  const inGroup = list.filter((e) => e.group === g);
  return inGroup.length > 0 && h`<h2>${g}</h2><ul class="list">${inGroup.map((e) => h`<li class="row"><button class="item grow" data-do="${action}" data-arg="${e.id}"><strong>${e.name}</strong></button>${edit && h`<button class="link" data-do="${edit}" data-arg="${e.id}" aria-label="Edit ${e.name}">Edit</button>`}</li>`)}</ul>`;
});
function pickerResults() {
  const text = S.picker.search.trim();
  const list = matching([...exercises().values()].filter((e) => !e.hidden), text);
  return h`<div class="stack"><button class="second" data-do="newFromPicker">${text ? `Add “${text}” as a new exercise` : 'Add a new exercise'}</button></div>
    ${!list.length && h`<p class="empty">No match in your exercises.</p>`}${pickList(GROUPS, list, 'addExercise', 'editFromPicker')}`;
}
// A food you've edited is used with your numbers.
const mealParts = (meal) => meal.parts.map((p) => {
  const mine = myFoods().get(p.food);
  if (!mine || mine.hidden) return { ...p };
  const item = asItem(mine);
  return p.unit in item.units ? { item, qty: p.qty, unit: p.unit } : { item, qty: Math.round(grams(p)), unit: 'g' };
});
const mealRow = (meal) => {
  const { kcal, protein } = estimate(mealParts(meal));
  return h`<li><button class="item" data-do="addCommonMeal" data-arg="${COMMON_MEALS.indexOf(meal)}"><strong>${meal.name}</strong><span class="small">About ${L.fmt(kcal, 0)} kcal · ${L.fmt(protein, 0)} g protein</span></button></li>`;
};
const FOLDED = ['Prepared dishes', 'Desserts and baking']; // too long to show with the other ingredients
const folded = (title, count, rows) => h`<details class="fold"><summary><span class="grow">${title}</span><span class="small">${count}</span></summary><ul class="list">${rows}</ul></details>`;
function mealResults() {
  const text = S.picker.search.trim();
  if (text) {
    const list = findMeals(text);
    if (list.length) return h`<ul class="list">${list.map(mealRow)}</ul>`;
    const close = closeMeals(text);
    return h`<p>No meal called “${text}”.${close.length > 0 && ' These are the closest.'} You can also go back and add the ingredients.</p>${close.length > 0 && h`<ul class="list">${close.map(mealRow)}</ul>`}`;
  }
  const groups = [...new Set(COMMON_MEALS.map((m) => m.group))];
  return h`<p class="small">${COMMON_MEALS.length} meals. Pick the closest one, then change or remove any part of it.</p>${groups.map((g) => {
    const list = COMMON_MEALS.filter((m) => m.group === g);
    return folded(g, list.length, list.map(mealRow));
  })}`;
}
function foodResults() {
  const text = S.picker.search.trim();
  const kind = S.picker.foods;
  const add = h`<div class="stack"><button class="second" data-do="newIngredient">${text ? `Add “${text}” as a new ingredient` : 'Add a new ingredient'}</button></div>`;
  const own = h`<div class="stack"><button class="second" data-do="addOwnFood">${text ? `Add “${text}” just to this meal, with my own numbers` : 'Add something just to this meal, with my own numbers'}</button></div>`;
  const note = { loading: 'Loading the full food list…', failed: 'The full food list hasn’t downloaded yet. Connect to the internet, then open this again.' }[lists.state];
  const row = (action, arg, f) => h`<li class="row"><button class="item grow" data-do="${action}" data-arg="${arg}"><strong>${f.name}</strong><span class="small">${L.fmt(f.kcal, 0)} kcal · ${L.fmt(f.protein)} g protein per 100 g</span></button><button class="link" data-do="editIngredient" data-arg="${arg}" aria-label="Edit ${f.name}">Edit</button></li>`;

  const matches = findFoods(text, kind);
  const common = matches.filter((f) => !myFoods().has(f.id));
  // Products are offered as either an ingredient or a sauce, so changes to them show in both places.
  const mine = findMine(text, matches).filter((f) => isListed(f.id) || f.kind === kind);
  const kept = mine.filter((f) => !f.hidden), gone = mine.filter((f) => f.hidden);
  const yours = kept.length > 0 && h`<h2>${kind === 'extra' ? 'Your sauces, oils and herbs' : 'Your ingredients'}</h2><ul class="list">${kept.map((f) => row('addMine', f.id, f))}</ul>`;
  const deleted = gone.length > 0 && h`<h2>Deleted</h2><ul class="list">${gone.map((f) => h`<li class="row"><strong class="item grow">${f.name}</strong><button class="link" data-do="restoreIngredient" data-arg="${f.id}" aria-label="Restore ${f.name}">Restore</button></li>`)}</ul>`;
  if (!text) {
    return h`<p class="small">${note ?? `Search ${L.fmt(lists.foods.rows.length + lists.products.rows.length, 0)} foods, drinks and supermarket products, by name or brand.`}</p>
      ${add}${yours}${pickList([...new Set(common.map((f) => f.group))].filter((g) => !FOLDED.includes(g)), common, 'addFood', 'editIngredient')}${FOLDED.map((g) => {
        const rows = common.filter((f) => f.group === g).sort((a, b) => a.name.localeCompare(b.name));
        return rows.length > 0 && folded(g, rows.length, rows.map((f) => row('addFood', f.id, f)));
      })}${own}${deleted}`;
  }
  const from = (name, title) => {
    if (!lists[name]) return { total: 0 };
    const skip = new Set([...myFoods().keys()].filter((id) => id.startsWith(`${name}:`)).map((id) => id.slice(name.length + 1)));
    const { total, hits } = searchList(lists[name], text, S.picker.more ?? 30, skip);
    return { total, html: total > 0 && h`<h2>${title}</h2><ul class="list">${hits.map((i) => row('addListed', `${name}.${i}`, readRow(lists[name].rows[i])))}</ul>
      ${total > hits.length && h`<p class="small">Showing ${hits.length} of ${L.fmt(total, 0)}. Add a brand or another word to narrow it down.</p><button class="link" data-do="moreFoods">Show more</button>`}` };
  };
  const dishes = kind === 'food' && text.length > 2 ? findMeals(text).slice(0, 5) : [];
  const everyday = from('foods', 'Everyday foods'), products = from('products', 'Supermarket products');
  return h`${yours}${common.length > 0 && h`<h2>Common</h2><ul class="list">${common.map((f) => row('addFood', f.id, f))}</ul>`}${dishes.length > 0 && h`<h2>Whole meals</h2><ul class="list">${dishes.map(mealRow)}</ul>`}${everyday.html}${products.html}
    ${note ? h`<p class="small">${note}</p>` : !kept.length && !common.length && !dishes.length && !everyday.total && !products.total && h`<p class="empty">No match. Try fewer words, or add it yourself.</p>`}${add}${own}${deleted}`;
}
// Searches changed foods by their new and original names.
function findMine(text, matches) {
  const all = [...myFoods().values()].sort((a, b) => a.name.localeCompare(b.name));
  if (!text) return all;
  const { hits } = searchList({ rows: all, index: indexNames(all.map((f) => (isListed(f.id) ? `${f.name} ${f.id.slice(f.id.indexOf(':') + 1)}` : f.name))) }, text, Infinity);
  return [...new Set([...hits.map((i) => all[i]), ...matches.map((f) => myFoods().get(f.id)).filter(Boolean)])];
}
// arg: the id of a changed or common food, or 'products.12' for a row in the full lists.
function ingredient(arg) {
  const f = myFoods().get(arg) ?? FOODS.get(arg);
  if (f) return Object.keys(f.units).join() === 'g' ? { ...f, units: household(f) } : f;
  const [name, i] = arg.split('.');
  const row = lists[name].rows[i];
  const food = readRow(row, S.picker?.foods);
  if (name === 'products') food.units = household(food);
  // Everyday foods already have sizes, but not the whole tin. FSANZ names put the main word first: "Bean, red kidney, canned, drained".
  else if (/^(bean|chickpea|lentil|tomato|corn|sweetcorn|peach|pear|apricot|pineapple|fruit salad|mixed bean|four bean).*canned/i.test(food.name)) food.units = { tin: /drained/i.test(food.name) ? 240 : 400, ...food.units };
  return { ...food, id: `${name}:${nameOf(row)}` };
}
const asItem = ({ name, kind, kcal, protein, units, cooked }) => ({ name, kind, kcal, protein, units, cooked: Boolean(cooked) });
const showFoods = () => { $('results').innerHTML = h`${foodResults()}`; };
function matching(list, text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((e) => words.every((w) => `${e.name} ${e.group}`.toLowerCase().includes(w)));
}

function tutorialList() {
  const list = matching([...exercises().values()].filter((e) => TUTORIALS.has(e.id) && !e.hidden), S.howSearch);
  if (!list.length) return h`<p class="empty">No tutorial for that yet.</p>`;
  return GROUPS.map((g) => {
    const inGroup = list.filter((e) => e.group === g);
    return inGroup.length > 0 && h`<h2>${g}</h2><ul class="list">${inGroup.map((e) => h`<li><button class="item with-picture" data-do="tutorial" data-arg="${e.id}"><img src="${TUTORIALS.get(e.id).pictures[1]}" width="64" height="64" alt="" loading="lazy"><strong>${e.name}</strong>${icons.next}</button></li>`)}</ul>`;
  });
}

// --- Meals ---

// In twelfths, so thirds and quarters are both whole numbers.
const PARTS = [[3, '¼', 'A quarter of the'], [4, '⅓', 'A third of the'], [6, '½', 'Half the'], [8, '⅔', 'Two thirds of the'], [9, '¾', 'Three quarters of the'], [12, 'All', 'The whole']];
function partRow(p, i) {
  const food = foodOf(p);
  const own = !p.food && !p.item;
  const name = food?.name ?? p.name ?? 'Unknown food';
  const remove = h`<button class="square" data-do="removePart" data-arg="${i}" aria-label="Remove ${name}">${icons.close}</button>`;
  if (own) return h`<li class="part"><div class="row"><strong class="grow">${name}</strong>${remove}</div><div class="fields">${field('Calories (kcal)', `parts.${i}.kcal`, p.kcal, 'num')}${field('Protein (g)', `parts.${i}.protein`, p.protein, 'num')}</div></li>`;
  return h`<li class="part"><div class="row"><div class="grow"><strong>${name}</strong><span class="small" data-shown="part-${i}">${partText(i)}</span></div>${remove}</div>
    ${food && h`<div class="amount">${p.unit === 'g' ? h`<input id="part-${i}" data-in="parts.${i}.qty" inputmode="decimal" autocomplete="off" value="${p.qty}" aria-label="Grams of ${name}">`
      : h`<button class="square" data-do="less" data-arg="${i}" aria-label="Less ${name}">${icons.minus}</button><strong class="num">${quantity(p.qty)}</strong><button class="square" data-do="more1" data-arg="${i}" aria-label="More ${name}">${icons.plus}</button>`}
      <select data-do="foodUnit" data-arg="${i}" id="unit-${i}" aria-label="Unit for ${name}">${Object.keys(food.units).map((u) => h`<option value="${u}" ${u === p.unit ? h`selected` : ''}>${u === 'g' ? 'grams' : u}</option>`)}</select></div>
      ${isContainer(p.unit) && h`<div class="segments parts" role="group" aria-label="How much of the ${p.unit}, ${name}">${PARTS.map(([n, text, spoken]) => h`<button data-do="partOf" data-arg="${i}.${n}" aria-pressed="${Math.round(p.qty * 12) === n}" aria-label="${spoken} ${p.unit}, ${name}">${text}</button>`)}</div>`}`}</li>`;
}
const partNumbers = (p) => (p.unit === 'g' || (!p.food && !p.item) ? { ...p, ...Object.fromEntries(['qty', 'kcal', 'protein'].filter((k) => k in p).map((k) => [k, L.parseNum(p[k]) ?? 0])) } : p);
const mealEstimate = (f = S.form) => estimate(f.parts.map(partNumbers), f.serve, f.cook);
function partText(i) {
  const p = partNumbers(S.form.parts[i]);
  const { kcal, protein } = mealEstimate().each[i];
  const g = grams(p, S.form.serve);
  return `${p.unit !== 'g' && g >= 1 ? `about ${L.fmt(g, 0)} g · ` : ''}${L.fmt(kcal, 0)} kcal · ${L.fmt(protein, 0)} g protein`;
}
function estimateText() {
  if (!S.form.parts.length) return h`<p>Add what was in the meal to see an estimate.</p>`;
  const { kcal, protein } = mealEstimate();
  return h`<p>Estimate</p><strong>${L.fmt(kcal, 0)} kcal</strong><strong>${L.fmt(protein, 0)} g protein</strong><p class="small">A rough guide. Brands and recipes vary, so check the label if it matters.</p>`;
}
function showEstimate() {
  $('estimate').innerHTML = h`${estimateText()}`;
  for (const el of document.querySelectorAll('[data-shown^="part-"]')) el.textContent = partText(Number(el.dataset.shown.slice(5)));
}
function mealName(parts) {
  const names = parts.map((p) => foodOf(p) ?? { ...p, kind: p.kind ?? 'food' }).filter((f, _, all) => f.kind === 'food' || all.length === 1).map((f) => f.name.split(',')[0]).slice(0, 3);
  const text = names.map((n, i) => (i ? n.toLowerCase() : n));
  return text.length > 1 ? `${text.slice(0, -1).join(', ')} and ${text.at(-1)}` : text[0] ?? 'Meal';
}

const moveButtons = (i, count) => h`<button class="square" data-do="moveUp" data-arg="${i}" aria-label="Move up" ${i === 0 ? h`disabled` : ''}>${icons.up}</button><button class="square" data-do="moveDown" data-arg="${i}" aria-label="Move down" ${i === count - 1 ? h`disabled` : ''}>${icons.down}</button><button class="square" data-do="removeItem" data-arg="${i}" aria-label="Remove exercise">${icons.close}</button>`;

// Shows the metric value whenever something else was typed.
function shown({ v, u } = {}, kind) {
  const n = L.toMetric(v, u);
  const metric = L.UNITS[kind][0];
  return n === null || u === metric ? '' : `= ${L.fmt(n, kind === 'distance' ? 2 : 1)} ${metric}`;
}

function exerciseCard(item, i, live) {
  const items = editing().items;
  const past = L.history(sessions().filter((s) => s.id !== editing().id), item.ex);
  const tip = live && L.suggest(past, item.bw ? 'body' : item.type);
  const last = past.at(-1);
  const lastText = last?.sets?.map((s) => (item.type === 'time' ? L.clock(s.sec) : `${s.kg ? `${L.fmt(s.kg)} kg × ` : ''}${s.reps}`)).join(', ');
  const top = h`<header><h3>${exName(item.ex, item.name)}</h3>${moveButtons(i, items.length)}</header>`;
  const input = (key, value, label, mode = 'decimal') => h`<input id="i-${key}" data-in="${key}" inputmode="${mode}" autocomplete="off" value="${value ?? ''}" aria-label="${label}">`;

  if (L.isCardio(item.type)) {
    const k = `items.${i}`;
    return h`<section class="exercise">${top}<div class="fields"><label>Minutes${input(`${k}.min`, item.min, 'Minutes', 'numeric')}</label><label>Seconds${input(`${k}.s`, item.s, 'Seconds', 'numeric')}</label></div>
      ${item.type === 'cardio' && h`<label>Distance<span class="with-unit">${input(`${k}.d.v`, item.d.v, 'Distance')}<button class="unit" data-do="unit" data-arg="${k}.d|distance" aria-label="Unit: ${item.d.u}. Change">${item.d.u}</button></span></label>`}
      <p class="small" data-shown="${k}">${cardioText(item)}</p>
      ${live && h`<button class="${item.done ? 'primary' : 'second'}" data-do="tickCardio" data-arg="${i}" aria-pressed="${Boolean(item.done)}">${item.done ? 'Done' : 'Mark as done'}</button>`}</section>`;
  }
  const timed = item.type === 'time';
  const plain = timed || item.bw; // one number to type
  const shape = plain ? 'timed' : live ? '' : 'past';
  let n = 0;
  return h`<section class="exercise">${top}
    ${live && (lastText || tip) && h`<p class="advice small">${lastText && `Last time: ${lastText}. `}${tip && h`<b>${tip.text}.</b> ${tip.why}`}</p>`}
    ${!timed && h`<label class="check"><input type="checkbox" id="bw-${i}" data-do="bodyOnly" data-arg="${i}" ${item.bw ? h`checked` : ''}>Body weight only</label>`}
    <div class="set columns ${shape}"><span>Set</span><span>${timed ? 'Seconds' : item.bw ? 'Reps' : item.type === 'body' ? 'Added weight' : 'Weight'}</span>${!plain && h`<span></span><span>Reps</span>`}<span></span></div>
    ${item.sets.map((s, j) => {
      const k = `items.${i}.sets.${j}`;
      const name = s.warm ? 'Warm-up' : `Set ${++n}`;
      return h`<div class="set ${shape}"><button class="n ${s.warm ? 'warm' : ''}" data-do="warm" data-arg="${k}" aria-label="${name}. Switch between warm-up and working set">${s.warm ? 'Warm' : n}</button>
        ${timed ? input(`${k}.sec`, s.sec, `${name} seconds`, 'numeric') : h`${!item.bw && h`${input(`${k}.w.v`, s.w.v, `${name} weight`)}<button class="unit" data-do="unit" data-arg="${k}.w|weight" aria-label="Unit: ${s.w.u}. Change">${s.w.u}</button>`}${input(`${k}.reps`, s.reps, `${name} reps`, 'numeric')}`}
        ${live ? h`<button class="tick" data-do="tick" data-arg="${k}" aria-pressed="${Boolean(s.done)}" aria-label="${name} done">${icons.tick}</button>` : h`<button class="square" data-do="removeSet" data-arg="${i}.${j}" aria-label="Remove ${name}">${icons.close}</button>`}</div>
        ${!plain && h`<p class="converted" data-shown="${k}.w">${shown(s.w, 'weight')}</p>`}`;
    })}
    <div class="row"><button class="link" data-do="addSet" data-arg="${i}">Add set</button>${live && item.sets.length > 1 && h`<button class="link" data-do="removeSet" data-arg="${i}.${item.sets.length - 1}">Remove last</button>`}<span class="grow"></span>${TUTORIALS.has(item.ex) && h`<button class="link" data-do="tutorial" data-arg="${item.ex}">How to do it</button>`}</div></section>`;
}

const seconds = (item) => {
  const min = L.parseNum(item.min), s = L.parseNum(item.s);
  return min === null && s === null ? null : Math.round((min ?? 0) * 60 + (s ?? 0));
};
function cardioText(item) {
  const km = item.d && L.toMetric(item.d.v, item.d.u);
  const p = L.pace(seconds(item), km);
  return [km && item.d.u !== 'km' && `${L.fmt(km, 2)} km`, p && `${L.clock(p)} per km`].filter(Boolean).join(' · ');
}

const MEASURES = [['weight', 'Body weight', 'weight'], ['waist', 'Waist', 'length'], ['chest', 'Chest', 'length'], ['arms', 'Upper arm', 'length'], ['hips', 'Hips', 'length'], ['thighs', 'Thigh', 'length']];
// Height is typed in cm, or in feet and inches.
function heightFields(cm) {
  const whole = cm ? Math.round(cm / 2.54) : null;
  return cm ? { cm: String(L.round(cm)), ft: String(Math.floor(whole / 12)), inches: String(whole % 12) } : { cm: '', ft: '', inches: '' };
}
// undefined when left empty, null when it isn't a number
function typedHeight(f) {
  const empty = (v) => String(v).trim() === '';
  if (f.unit === 'cm') return empty(f.cm) ? undefined : L.parseNum(f.cm);
  if (empty(f.ft) && empty(f.inches)) return undefined;
  const ft = L.parseNum(f.ft), inches = empty(f.inches) ? 0 : L.parseNum(f.inches);
  return ft === null || inches === null || inches >= 12 ? null : (ft * 12 + inches) * 2.54;
}
const heightText = (cm) => (profile().unit === 'ft' ? `${L.fmt(cm, 0)} cm (${heightFields(cm).ft} ft ${heightFields(cm).inches} in)` : `${L.fmt(cm)} cm`);
const measured = (m, key) => (key === 'weight' ? m.kg : m.cm?.[key]);

// --- Progress ---

const WEEK_STATS = {
  gym: (w) => [['Time', L.duration(w.sec)], ['Workouts', w.workouts], ['Weight lifted', `${L.fmt(w.kg, 0)} kg`]],
  cardio: (w) => [['Distance', `${L.fmt(w.km, 2)} km`], ['Time', L.duration(w.sec)], ['Pace', w.km > 0 ? `${L.clock(w.paced / w.km)} /km` : '-']],
};
const weekStats = (w) => [...WEEK_STATS[S.kind](w), ...(bodyWeight() ? [['Burned', kcalText(w.burned)]] : [])];
const stats = (rows) => h`<dl class="stats">${rows.map(([name, value]) => h`<div><dt>${name}</dt><dd>${value}</dd></div>`)}</dl>`;

function weekHead(w) {
  return h`<h2>${weekRange(w.start, w.end)}</h2>`;
}
const weekBody = (w) => h`${stats(weekStats(w))}${w.untimed > 0 && h`<p class="small">${w.untimed === 1 ? '1 workout has' : `${w.untimed} workouts have`} no time logged. Open ${w.untimed === 1 ? 'it' : 'them'} in Activities to add it.</p>`}`;

function weekCard() {
  const weeks = L.weekly(sessions(), today(), S.kind, 12, burned);
  const found = weeks.findIndex((w) => w.start === S.week);
  const chosen = found < 0 ? weeks.length - 1 : found;
  // Cardio without any distance, such as the stair climber, is charted by time.
  const byKm = S.kind === 'cardio' && (weeks.some((w) => w.km > 0) || !weeks.some((w) => w.sec > 0));
  const long = !byKm && Math.max(...weeks.map((w) => w.sec)) > 5400;
  const text = (w) => `${weekRange(w.start, w.end)}: ${weekStats(w).map(([name, value]) => `${name} ${value}`).join(', ')}`;
  return h`<section class="weekly"><div class="row"><div class="grow" id="week-head">${weekHead(weeks[chosen])}</div>
      <span class="pick">${S.kind === 'gym' ? icons.log : icons.activities}<select id="kind" data-do="kind" aria-label="Show">${[['gym', 'Gym'], ['cardio', 'Cardio']].map(([id, name]) => h`<option value="${id}" ${id === S.kind ? h`selected` : ''}>${name}</option>`)}</select>${icons.down}</span></div>
    <div id="week-body" aria-live="polite">${weekBody(weeks[chosen])}</div>
    <p class="past-weeks">Past 12 weeks</p>
    ${weekChart('weeks', {
      weeks: weeks.map((w) => ({ start: w.start, value: byKm ? w.km : w.sec / (long ? 3600 : 60), text: text(w) })),
      chosen, label: byKm ? 'Distance per week' : 'Time per week',
      format: (v) => `${L.fmt(v)} ${byKm ? 'km' : long ? 'h' : 'min'}`,
      onPick(i) {
        S.week = i === weeks.length - 1 ? null : weeks[i].start;
        $('week-head').innerHTML = h`${weekHead(weeks[i])}`;
        $('week-body').innerHTML = h`${weekBody(weeks[i])}`;
      },
    })}
    ${!loading() && (!bodyWeight() || !profile().cm) && h`<button class="link" data-do="editProfile">Add your ${bodyWeight() ? 'height' : profile().cm ? 'weight' : 'height and weight'} ${bodyWeight() ? 'for better estimates of' : 'to see'} calories burned</button>`}</section>`;
}

const burnedOn = (from, to = from) => sessions().reduce((n, s) => n + (s.date >= from && s.date <= to ? burned(s)?.total ?? 0 : 0), 0);
function foodDayText(d) {
  const active = burnedOn(d.date);
  const extra = active >= 5 && h`<span class="small">About ${kcalText(active)} burned in workouts</span>`;
  if (!d.count) return h`<p><strong>${longDate(d.date)}</strong> ${d.date > today() ? 'Still to come' : 'No meals logged'}${extra}</p>${d.date <= today() && h`<button class="link" data-do="seeMeals" data-arg="${d.date}">Add meals</button>`}`;
  return h`<p><strong>${longDate(d.date)}</strong> ${L.fmt(d.kcal, 0)} kcal · ${L.fmt(d.protein, 0)} g protein${extra}</p><button class="link" data-do="seeMeals" data-arg="${d.date}">See meals</button>`;
}
function foodCard() {
  const now = L.weekStart(today());
  const start = S.foodWeek ?? now;
  const { days, logged, kcal, protein, withoutToday } = L.foodWeek(meals(), start, today());
  const first = meals().reduce((a, m) => (m.date < a ? m.date : a), now);
  const aim = target();
  // Start on the day last tapped, or the latest one with meals.
  const picked = days.findIndex((d) => d.date === S.foodPick);
  const chosen = picked >= 0 ? picked : Math.max(0, days.findLastIndex((d) => d.count > 0));
  const active = burnedOn(start, L.addDays(start, 6));
  const gap = aim && kcal !== null ? Math.round((kcal - aim.kcal) / 10) * 10 : null;
  return h`<section class="weekly" aria-label="Calories from meals"><h2>Calories</h2>
    <div class="row pager"><button class="square" data-do="foodWeek" data-arg="${L.addDays(start, -7)}" aria-label="Previous week" ${start <= first ? h`disabled` : ''}>${icons.back}</button><span class="grow">${start === now ? 'This week' : weekRange(start, L.addDays(start, 6))}</span>
      <button class="square" data-do="foodWeek" data-arg="${L.addDays(start, 7)}" aria-label="Next week" ${start >= now ? h`disabled` : ''}>${icons.next}</button></div>
    ${logged ? h`${stats([['Calories a day', `${L.fmt(kcal, 0)} kcal`], ['Protein a day', `${L.fmt(protein, 0)} g`], ['Days logged', `${logged} of 7`]])}
      ${gap !== null && h`<p>${Math.abs(gap) < 50 ? 'On average, right around your daily target.' : `On average, ${L.fmt(Math.abs(gap), 0)} kcal ${gap > 0 ? 'over' : 'under'} your daily target.`}</p>`}
      ${active >= 5 && h`<p>Your workouts burned about ${kcalText(active)} ${start === now ? 'so far this week' : 'that week'}.</p>`}
      ${dayChart('food', {
        days: days.map((d) => ({ date: d.date, value: d.kcal, text: `${longDate(d.date)}: ${d.count ? `${L.fmt(d.kcal, 0)} kcal, ${L.fmt(d.protein, 0)} g protein` : 'no meals logged'}` })),
        chosen, target: aim?.kcal, label: 'Calories per day', format: (v) => L.fmt(v, 0),
        onPick(i) { S.foodPick = days[i].date; $('food-day').innerHTML = h`${foodDayText(days[i])}`; },
      })}
      ${aim && h`<p class="target-key small">Daily target: ${L.fmt(aim.kcal, 0)} kcal</p>`}
      <div class="row day" id="food-day" aria-live="polite">${foodDayText(days[chosen])}</div>
      ${withoutToday && h`<p class="small">Averages leave out today until it’s finished.</p>`}`
    : h`<p class="empty">${start === now ? 'No meals logged this week yet.' : 'No meals logged this week.'}</p>${start === now && h`<button class="second" data-do="seeMeals" data-arg="${today()}">Add a meal</button>`}`}</section>`;
}

function itemSummary(item) {
  if (L.isCardio(item.type)) return [item.km > 0 && `${L.fmt(item.km, 2)} km`, L.duration(item.sec ?? 0)].filter(Boolean).join(' in ');
  const sets = L.working(item);
  if (!sets.length) return 'Warm-up only';
  const count = `${sets.length} set${sets.length === 1 ? '' : 's'}`;
  if (item.type === 'time') return `${count}, longest ${L.clock(Math.max(...sets.map((s) => s.sec)))}`;
  const best = sets.reduce((a, b) => (b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a));
  return `${count}, best ${best.kg > 0 ? `${L.fmt(best.kg, 2)} kg × ${best.reps}` : `${best.reps} reps`}`;
}

function activity(s) {
  const t = L.sessionTotals(s);
  const start = s.start && L.dateKey(new Date(s.start)) === s.date ? ` at ${new Date(s.start).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : '';
  const cardio = s.items.every((i) => L.isCardio(i.type));
  const pace = L.pace(s.items.reduce((n, i) => n + (i.km > 0 ? i.sec : 0), 0), t.km);
  const rows = cardio ? [t.km > 0 && ['Distance', `${L.fmt(t.km, 2)} km`], pace && ['Pace', `${L.clock(pace)} /km`], ['Time', L.duration(t.sec)]]
    : [['Time in gym', s.minutes ? L.duration(s.minutes * 60) : 'Not logged'], ['Sets', t.sets], t.kg > 0 && ['Weight lifted', `${L.fmt(t.kg, 0)} kg`]];
  if (burned(s)?.total >= 5) rows.push(['Burned', `about ${kcalText(burned(s).total)}`]);
  const wins = [...(recs().news[s.id] ?? []).map((r) => `New record: ${recordText(r)}`), streaks()[s.id] && `You reached a ${streaks()[s.id]} week streak`].filter(Boolean);
  return h`<li class="activity"><p class="small">${shortDate(s.date)}${start}</p>
    <div class="row"><h2 class="grow">${s.name}</h2><button class="link" data-do="editSession" data-arg="${s.id}" aria-label="Edit ${s.name}, ${shortDate(s.date)}">Edit</button></div>
    ${stats(rows.filter(Boolean))}
    ${wins.length > 0 && h`<ul class="wins">${wins.map((w) => h`<li>${icons.medal}<span>${w}</span></li>`)}</ul>`}
    <table><tbody>${s.items.map((i) => h`<tr><td>${exName(i.ex, i.name)}</td><td>${itemSummary(i)}</td></tr>`)}</tbody></table>
    ${s.note && h`<p class="note">${s.note}</p>`}</li>`;
}
function activities() {
  const count = screen().more ?? 20;
  return sessions().length ? h`<ul class="feed">${sessions().slice(0, count).map(activity)}</ul>${sessions().length > count && h`<button class="second" data-do="more">Show more</button>`}` : none('Your workouts will appear here.');
}

// --- Drawing ---

const LISTS = new Set(['home', 'log', 'food', 'progress', 'body', 'exercises']); // no typing here, so safe to redraw when data arrives

function render(quiet = false) {
  cache = {};
  if (!quiet) clearCharts();
  if ((screen().name === 'live' || screen().name === 'finish') && !S.live) S.stack = [{ name: 'home' }];
  const focus = document.activeElement?.id;
  const html = S.picker ? pickerScreen() : screens[screen().name]();
  const markup = String(Array.isArray(html) ? html.join('') : html);
  if (quiet && markup === drawn) return drawNotice(); // nothing changed, so don't disturb open menus or taps
  drawn = markup;
  $('main').innerHTML = markup;
  $('main').classList.toggle('editing', Boolean($('main').querySelector('.actions')));
  for (const bar of document.querySelectorAll('[data-width]')) bar.style.width = `${bar.dataset.width}%`;
  if (focus && $('main').querySelector(`#${CSS.escape(focus)}`)) $(focus).focus({ preventScroll: true });
  const root = S.stack[0].name;
  $('tabs').hidden = Boolean(S.picker) || $('main').classList.contains('editing');
  $('tabs').innerHTML = [['home', 'Home'], ['log', 'Log'], ['food', 'Food'], ['progress', 'Progress'], ['tutorials', 'Tutorials']]
    .map(([id, name]) => h`<button data-do="tab" data-arg="${id}" ${root === id ? h`aria-current="page"` : ''}>${icons[id]}${name}</button>`).join('');
  drawCharts();
  drawNotice();
  drawRest();
}

function drawNotice() {
  const { phase, failed } = store.status;
  let text = '';
  if (phase === 'unavailable') text = 'This browser won’t let the app save data. Turn off Private Browsing, then reopen it.';
  else if (failed === 'full') text = 'This phone is out of space, so your latest changes aren’t saved. Free some space, then try again.';
  else if (failed) text = 'Your latest changes aren’t saved yet. Keep the app open and try again.';
  const html = String(h`${text}${failed && phase !== 'unavailable' && h` <button data-do="retry">Try again</button>`}`);
  if ($('notice').innerHTML !== html) $('notice').innerHTML = html;
}

let toastTimer, undo;
function toast(text, onUndo) {
  undo = onUndo;
  $('toast').innerHTML = h`<span>${text}</span>${onUndo && h`<button data-do="undo">Undo</button>`}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').textContent = ''; }, onUndo ? 7000 : 3000);
}

// --- Rest countdown: silent, and based on the clock so it's right after switching apps ---

function drawRest() {
  const rest = S.live?.rest;
  const box = $('rest');
  const left = rest ? rest.end - Date.now() : 0;
  if (!rest || screen().name !== 'live' || S.picker || left < -60000) { box.hidden = true; box.textContent = ''; return; }
  if (box.hidden || !box.firstChild) {
    box.hidden = false;
    box.innerHTML = h`<div><i></i><strong></strong><span class="grow"></span><button data-do="restMore">+15 s</button><button data-do="restSkip"></button></div>`;
  }
  const done = left <= 0;
  box.classList.toggle('done', done);
  box.querySelector('strong').textContent = done ? '0:00' : L.clock(Math.ceil(left / 1000));
  box.querySelector('span').textContent = done ? 'Ready for your next set' : 'Rest';
  box.querySelector('[data-do=restSkip]').textContent = done ? 'Close' : 'Skip';
  box.querySelector('i').style.width = `${done ? 0 : Math.min(100, (left / rest.len) * 100)}%`;
}
setInterval(drawRest, 250);

// --- Editing ---

const editing = () => (screen().name === 'live' || screen().name === 'finish' ? S.live : S.form);
// The copy of a finished workout is only dropped once the real one is on disk.
const settle = (saved) => { if (saved && !S.live) keepLive(); return saved; };
const keepLive = () => store.local.set(LIVE, S.live);
const at = (path) => path.split('.').reduce((o, k) => o?.[k], editing());

function setAt(path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((o, k) => o[k], editing())[last] = value;
}

const rememberUnit = (kind, u) => {
  // Not until saved settings have loaded, or this could replace them.
  if (store.status.phase === 'ready') store.saveSetting('units', { ...store.setting('units', {}), [kind]: u });
};

// Body weight only: no added weight on any set.
const noWeight = (sets, type) => sets.every((s) => !s.kg) && (type === 'body' || sets.every((s) => String(s.w?.v ?? '') === ''));

function newItem(ex, setCount) {
  const e = exercises().get(ex.ex ?? ex.id) ?? ex;
  const item = { ex: e.id ?? ex.ex, name: e.name, type: e.type };
  if (L.isCardio(e.type)) return { ...item, min: '', s: '', d: e.type === 'cardio' ? { v: '', u: unit('distance') } : null };
  // Start from what was done last time.
  const last = L.history(sessions(), item.ex).at(-1)?.sets ?? [];
  if (e.type !== 'time') item.bw = last.length ? noWeight(last, e.type) : e.type === 'body';
  const count = setCount ?? (last.length || L.GOALS[goal()].sets);
  item.sets = Array.from({ length: count }, (_, i) => {
    const s = last[Math.min(i, last.length - 1)];
    return e.type === 'time' ? { sec: s?.sec ?? '' } : { w: s?.w ? { ...s.w } : { v: '', u: unit('weight') }, reps: s?.reps ?? '' };
  });
  return item;
}

function begin(name, items = []) {
  S.live = { id: store.newId(), name, date: today(), start: Date.now(), items };
  keepLive();
  S.stack = [{ name: 'log' }];
  go('live');
}

// Turns typed text into a saved set, or explains what's missing.
function readSet(s, { type, bw }) {
  if (type === 'time') {
    const sec = L.parseNum(s.sec);
    return sec > 0 && sec <= 7200 ? { sec: Math.round(sec), warm: Boolean(s.warm) } : { error: 'Enter how many seconds you held it.' };
  }
  const reps = L.parseNum(s.reps);
  if (!Number.isInteger(reps) || reps < 1 || reps > 500) return { error: 'Enter the reps as a whole number.' };
  if (bw) return { w: { v: '', u: s.w.u }, kg: 0, reps, warm: Boolean(s.warm) };
  const blank = String(s.w.v ?? '').trim() === '';
  const kg = blank && type === 'body' ? 0 : L.toMetric(s.w.v, s.w.u);
  if (kg === null || kg > 1000) return { error: blank ? 'Enter the weight, or tick Body weight only.' : 'Check the weight.' };
  return { w: { v: blank ? '' : String(s.w.v).trim(), u: s.w.u }, kg, reps, warm: Boolean(s.warm) };
}
function readCardio(item) {
  const sec = seconds(item);
  if (!(sec > 0) || sec > 86400) return { error: `Enter a time for ${item.name}.` };
  const out = { min: item.min, s: item.s, sec };
  if (item.type === 'cardiotime') return out;
  const typed = String(item.d.v ?? '').trim();
  const km = typed ? L.toMetric(typed, item.d.u) : null;
  if (typed && (km === null || km > 1000)) return { error: `Check the distance for ${item.name}.` };
  return { ...out, d: { v: typed, u: item.d.u }, km };
}

function readItems(items, onlyDone) {
  const out = [];
  for (const item of items) {
    const common = { ex: item.ex, name: exName(item.ex, item.name), type: item.type };
    if (L.isCardio(item.type)) {
      if (onlyDone && !item.done) continue;
      const c = readCardio({ ...item, name: common.name });
      if (c.error) return c;
      out.push({ ...common, ...c });
      continue;
    }
    const sets = [];
    for (const s of item.sets) {
      if (onlyDone && !s.done) continue;
      const empty = item.type === 'time' ? s.sec === '' : s.reps === '' && (item.bw || String(s.w.v) === '');
      if (!onlyDone && empty) continue;
      const r = readSet(s, item);
      if (r.error) return { error: `${common.name}: ${r.error}` };
      sets.push(r);
    }
    if (sets.length) out.push({ ...common, ...(item.bw && { bw: true }), sets });
  }
  return { items: out };
}

function readMinutes(value) {
  if (String(value ?? '').trim() === '') return null;
  const n = L.parseNum(value);
  return n !== null && n <= 1440 ? Math.round(n) : undefined;
}
const fail = (text) => { problem = text; render(); document.querySelector('.problem')?.scrollIntoView({ block: 'center' }); };
const validDate = (d) => /^\d{4}-\d\d-\d\d$/.test(d ?? '') && d <= today();

function removeWithUndo(list, id, label) {
  const old = store.one(list, id);
  store.remove(list, id);
  back();
  toast(`${label} deleted`, old && (() => store.put(list, old)));
}

// --- Actions: data-do="name" data-arg="..." ---

const act = {
  go: (name) => go(name), back, tab,
  retry: async () => settle(await store.flush()),
  undo: () => { undo?.(); $('toast').textContent = ''; },
  more: () => { screen().more = (screen().more ?? 20) + 30; render(); },

  // Workouts
  startEmpty: () => begin(''),
  resume: () => { S.stack = [{ name: 'log' }]; go('live'); },
  startRoutine(id) {
    if (S.live) return toast('Finish or discard your current workout first');
    const r = store.one('routines', id);
    begin(r.name, r.items.map((i) => newItem(i, i.sets)));
  },
  addPast() { S.form = { id: store.newId(), name: '', date: today(), minutes: '', note: '', items: [] }; go('past'); },
  editSession(id) {
    const s = store.one('sessions', id);
    S.form = { ...structuredClone(s), saved: true };
    for (const i of S.form.items) {
      if (i.type === 'cardio') i.d ??= { v: '', u: 'km' };
      else if (i.sets && i.type !== 'time') i.bw ??= noWeight(i.sets, i.type);
    }
    go('past');
  },
  pick: () => { problem = ''; setS({ picker: { search: '' } }); scrollTo(0, 0); },
  newFromPicker() {
    // Set aside what's being edited; back() and saveExercise bring it back.
    const under = { form: S.form, picker: S.picker };
    const name = S.picker.search.trim();
    S.form = { id: store.newId(), name: name.charAt(0).toUpperCase() + name.slice(1), group: 'Chest', type: 'weight' };
    S.picker = null;
    go('exercise', { under, adding: true });
  },
  editFromPicker(id) {
    const under = { form: S.form, picker: S.picker };
    S.picker = null;
    act.editExercise(id, under);
  },
  closePicker: () => setS({ picker: null }),
  addExercise(id) {
    const e = exercises().get(id);
    const isRoutine = screen().name === 'routine';
    editing().items.push(isRoutine ? { ex: id, name: e.name, type: e.type, sets: L.GOALS[goal()].sets } : newItem(e));
    S.picker = null;
    render();
    [...document.querySelectorAll('.exercise, main .list > li')].at(-1)?.scrollIntoView({ block: 'center' });
  },
  removeItem(i) { editing().items.splice(i, 1); render(); },
  moveUp(i) { const a = editing().items; a.splice(i - 1, 0, ...a.splice(i, 1)); render(); },
  moveDown(i) { act.moveUp(Number(i) + 1); },
  addSet(i) {
    const { sets, type } = editing().items[i];
    const s = sets.at(-1);
    sets.push(type === 'time' ? { sec: s?.sec ?? '' } : { w: s ? { ...s.w } : { v: '', u: unit('weight') }, reps: s?.reps ?? '' });
    render();
  },
  removeSet(arg) { const [i, j] = arg.split('.'); editing().items[i].sets.splice(j, 1); render(); },
  bodyOnly(i, el) { editing().items[i].bw = el.checked; render(); },
  warm(path) { const s = at(path); s.warm = !s.warm; render(); },
  unit(arg) {
    const [path, kind] = arg.split('|');
    const options = L.UNITS[kind];
    const v = at(path);
    v.u = options[(options.indexOf(v.u) + 1) % options.length];
    rememberUnit(kind, v.u);
    render();
  },
  tick(path) {
    const s = at(path);
    problem = '';
    if (s.done) { s.done = false; return render(); }
    const r = readSet(s, S.live.items[path.split('.')[1]]);
    if (r.error) return toast(r.error);
    s.done = true;
    if (store.setting('rest', true) && !s.warm) {
      const len = L.GOALS[goal()].rest * 1000;
      S.live.rest = { end: Date.now() + len, len };
    }
    render();
  },
  tickCardio(i) {
    const item = S.live.items[i];
    if (!item.done) {
      const r = readCardio(item);
      if (r.error) return toast(r.error);
    }
    item.done = !item.done;
    render();
  },
  restMore() { const r = S.live.rest; r.end = Math.max(r.end, Date.now()) + 15000; r.len = Math.max(r.len, r.end - Date.now()); drawRest(); },
  restSkip() { delete S.live.rest; drawRest(); },
  finish() {
    const r = readItems(S.live.items, true);
    if (r.error) return fail(r.error);
    if (!r.items.length) return fail('Tick at least one set before you finish.');
    S.live.minutes ??= Math.max(1, Math.round((Date.now() - S.live.start) / 60000));
    go('finish');
  },
  async saveLive() {
    const w = S.live;
    const r = readItems(w.items, true);
    const minutes = readMinutes(w.minutes);
    if (r.error) return fail(r.error);
    if (minutes === undefined) return fail('Enter the minutes as a number.');
    const saving = store.put('sessions', { id: w.id, name: w.name?.trim() || 'Workout', date: w.date, start: w.start, minutes, note: w.note?.trim() ?? '', items: r.items });
    S.live = null;
    tab('home');
    const n = recs().news[w.id]?.length;
    if (!settle(await saving)) return; // the notice at the top explains
    toast(n ? `Workout saved with ${n} new record${n === 1 ? '' : 's'}` : 'Workout saved');
  },
  discard: () => { S.live = null; keepLive(); tab('log'); },
  async savePast() {
    const w = S.form;
    const r = readItems(w.items, false);
    const minutes = readMinutes(w.minutes);
    if (!validDate(w.date)) return fail('Choose a date, up to today.');
    if (minutes === undefined) return fail('Enter the minutes as a number.');
    if (r.error) return fail(r.error);
    if (!r.items.length) return fail('Add at least one set or some cardio.');
    const cardio = r.items.every((i) => L.isCardio(i.type));
    const saving = store.put('sessions', { id: w.id, name: w.name?.trim() || (cardio ? r.items[0].name : 'Workout'), date: w.date, start: w.start ?? null, minutes, note: w.note?.trim() ?? '', items: r.items });
    back();
    if (await saving) toast('Workout saved');
  },
  deleteSession: () => removeWithUndo('sessions', S.form.id, 'Workout'),

  // Routines
  newRoutine() { S.form = { id: store.newId(), name: '', items: [] }; go('routine'); },
  editRoutine(id) { S.form = { ...structuredClone(store.one('routines', id)), saved: true }; go('routine'); },
  setsLess(i) { const x = S.form.items[i]; x.sets = Math.max(1, x.sets - 1); render(); },
  setsMore(i) { const x = S.form.items[i]; x.sets = Math.min(12, x.sets + 1); render(); },
  saveRoutine() {
    const { id, name, items } = S.form;
    if (!name.trim()) return fail('Give the routine a name.');
    if (!items.length) return fail('Add at least one exercise.');
    store.put('routines', { id, name: name.trim(), items });
    back();
  },
  deleteRoutine: () => removeWithUndo('routines', S.form.id, 'Routine'),

  // Food
  foodDay: (d) => setS({ foodDay: d >= today() ? null : d }),
  newMeal() { S.form = { id: store.newId(), date: S.foodDay ?? today(), name: '', serve: 'average', cook: 'none', parts: [] }; go('meal'); },
  editMeal(id) {
    const m = structuredClone(store.one('meals', id));
    S.form = { serve: 'average', cook: 'none', ...m, parts: m.parts ?? [], manual: !m.parts?.length, saved: true };
    go('meal');
  },
  mealMode(mode) {
    const f = S.form;
    if (mode && !f.manual && f.parts.length) Object.assign(f, mealEstimate()); // start from the estimate
    f.manual = Boolean(mode);
    render();
  },
  serve(id) { S.form.serve = id; render(); },
  cook(_, el) { S.form.cook = el.value; render(); },
  pickMeal() { problem = ''; setS({ picker: { search: '', meals: true } }); scrollTo(0, 0); },
  addCommonMeal(i) {
    const f = S.form, meal = COMMON_MEALS[i];
    if (!f.parts.length && !f.name?.trim()) f.name = meal.name;
    f.parts.push(...mealParts(meal));
    S.picker = null;
    render();
    scrollTo(0, 0);
    toast(`${meal.name} added`);
  },
  pickFood(kind) { problem = ''; const loaded = loadLists(); // first, so the screen can say it's loading
    setS({ picker: { search: '', foods: kind } });
    scrollTo(0, 0);
    loaded.then(() => { if (S.picker?.foods) showFoods(); });
  },
  moreFoods() { S.picker.more = (S.picker.more ?? 30) + 50; showFoods(); },
  addListed(arg) {
    const item = { ...asItem(ingredient(arg)), kind: S.picker.foods };
    const unit = Object.keys(item.units)[0];
    act.addPart({ item, qty: unit === 'g' ? 100 : 1, unit });
  },
  addMine: (id) => act.addListed(id),
  newIngredient() {
    const under = { form: S.form, picker: S.picker };
    const name = S.picker.search.trim();
    S.form = { id: store.newId(), name: name.charAt(0).toUpperCase() + name.slice(1), kind: S.picker.foods, kcal: '', protein: '', units: { serving: '' }, cooked: false };
    S.picker = null;
    go('ingredient', { under, adding: true });
  },
  editIngredient(arg) {
    const f = ingredient(arg);
    const under = { form: S.form, picker: S.picker };
    const { g: _, ...units } = f.units;
    S.form = { ...asItem(f), id: f.id, units: Object.keys(units).length ? units : { serving: '' }, saved: true, original: f, changed: myFoods().has(f.id) && (FOODS.has(f.id) || isListed(f.id)) };
    S.picker = null;
    go('ingredient', { under });
  },
  saveIngredient() {
    const f = S.form;
    const name = f.name.trim(), kcal = L.parseNum(f.kcal), protein = String(f.protein).trim() === '' ? 0 : L.parseNum(f.protein);
    if (!name) return fail('Give the ingredient a name.');
    if (!(kcal !== null && kcal >= 0 && kcal <= 905)) return fail('Enter the calories per 100 g, from 0 to 900.');
    if (!(protein !== null && protein >= 0 && protein <= 100)) return fail('Enter the protein per 100 g, from 0 to 100.');
    const units = {};
    for (const [u, typed] of Object.entries(f.units)) {
      if (String(typed).trim() === '') continue;
      const g = L.parseNum(typed);
      if (!(g > 0 && g <= 5000)) return fail(`Enter the weight of 1 ${u} in grams, or leave it empty.`);
      units[u] = g;
    }
    const same = [...myFoods().values()].find((x) => x.id !== f.id && !x.hidden && x.kind === f.kind && x.name.toLowerCase() === name.toLowerCase());
    if (same) return fail(`You already have ${same.name}.`);
    store.put('foods', { ...asItem(f), id: f.id, name, kcal, protein, units: { ...units, g: 1 }, hidden: false });
    const { adding } = screen();
    back();
    if (adding) act.addMine(f.id);
  },
  deleteIngredient() {
    const { id } = S.form;
    const old = store.one('foods', id);
    const f = S.form.original; // not what's half typed in the form
    back();
    store.put('foods', { ...asItem(f), id, hidden: true });
    render();
    toast(`${f.name} deleted`, () => { if (old) store.put('foods', old); else store.remove('foods', id); render(); });
  },
  resetIngredient() {
    const old = store.one('foods', S.form.id);
    store.remove('foods', old.id);
    back();
    toast('Changes undone', () => { store.put('foods', old); render(); });
  },
  restoreIngredient(id) {
    const f = store.one('foods', id);
    store.put('foods', { ...f, hidden: false });
    render();
    toast(`${f.name} restored`);
  },
  addPart(part) {
    S.form.parts.push(part);
    S.picker = null;
    render();
    document.querySelector(`[data-do="removePart"][data-arg="${S.form.parts.length - 1}"]`)?.scrollIntoView({ block: 'center' });
  },
  addFood(id) { const unit = Object.keys(FOODS.get(id).units)[0]; act.addPart({ food: id, qty: unit === 'g' ? 100 : 1, unit }); },
  addOwnFood() {
    const name = S.picker.search.trim() || (S.picker.foods === 'extra' ? 'Other sauce' : 'Other ingredient');
    act.addPart({ name: name.charAt(0).toUpperCase() + name.slice(1), kind: S.picker.foods, kcal: '', protein: '' });
  },
  removePart(i) { S.form.parts.splice(i, 1); render(); },
  less(i) { const p = S.form.parts[i]; p.qty = step(p.qty, false); render(); },
  more1(i) { const p = S.form.parts[i]; p.qty = step(p.qty, true); render(); },
  partOf(arg) { const [i, n] = arg.split('.').map(Number); S.form.parts[i].qty = n / 12; render(); },
  foodUnit(i, el) {
    const p = S.form.parts[i];
    // Keep the amount when switching to grams; otherwise start again from one.
    if (el.value === 'g') p.qty = Math.round(grams(p, S.form.serve)); else if (p.unit === 'g') p.qty = 1;
    p.unit = el.value;
    render();
  },
  saveMeal() {
    const f = S.form;
    let out;
    if (f.manual) {
      const kcal = L.parseNum(f.kcal), protein = String(f.protein ?? '').trim() === '' ? 0 : L.parseNum(f.protein);
      if (!f.name?.trim()) return fail('Give the meal a name.');
      if (kcal === null || kcal > 10000) return fail('Enter the calories as a number.');
      if (protein === null || protein > 1000) return fail('Enter the protein as a number.');
      out = { name: f.name.trim(), kcal: Math.round(kcal), protein: Math.round(protein) };
    } else {
      if (!f.parts.length) return fail('Add at least one ingredient.');
      for (const p of f.parts) {
        const name = foodOf(p)?.name ?? p.name;
        if (p.unit === 'g' && !(L.parseNum(p.qty) > 0 && L.parseNum(p.qty) <= 5000)) return fail(`Enter how many grams of ${name.toLowerCase()}.`);
        if (!p.food && !p.item && (L.parseNum(p.kcal) === null || (String(p.protein).trim() !== '' && L.parseNum(p.protein) === null))) return fail(`Enter the calories and protein for ${name} as numbers.`);
      }
      const { kcal, protein } = mealEstimate();
      const parts = f.parts.map(partNumbers);
      out = { name: f.name?.trim() || mealName(parts), kcal, protein, serve: f.serve, cook: f.cook, parts };
    }
    store.put('meals', { id: f.id, date: f.date, at: f.at ?? Date.now(), estimated: !f.manual, ...out });
    if (f.keep) store.put('savedMeals', { id: store.newId(), ...out });
    back();
  },
  deleteMeal: () => removeWithUndo('meals', S.form.id, 'Meal'),
  quickMeal(id) {
    const { id: _, ...meal } = store.one('savedMeals', id);
    const added = store.newId();
    store.put('meals', { id: added, ...meal, date: S.foodDay ?? today(), at: Date.now(), estimated: Boolean(meal.parts?.length) });
    toast(`${meal.name} added`, () => store.remove('meals', added));
  },
  deleteSaved(id) { const old = store.one('savedMeals', id); store.remove('savedMeals', id); toast('Saved meal removed', () => store.put('savedMeals', old)); },
  editTargets() { S.form = { ...(target() ?? { kcal: '', protein: '' }) }; go('targets'); },
  suggestedTargets() { store.saveSetting('targets', null); back(); },
  saveTargets() {
    const kcal = L.parseNum(S.form.kcal), protein = L.parseNum(S.form.protein);
    if (!(kcal >= 1200 && kcal <= 6000)) return fail('Choose between 1,200 and 6,000 kcal. For less, speak to a doctor or dietitian first.');
    if (!(protein >= 20 && protein <= 400)) return fail('Choose between 20 and 400 g of protein.');
    store.saveSetting('targets', { kcal: Math.round(kcal), protein: Math.round(protein) });
    back();
  },

  // Progress
  part(part) { setS({ part }); scrollTo(0, 0); },
  kind: (_, el) => setS({ kind: el.value }),
  foodWeek: (start) => setS({ foodWeek: start === L.weekStart(today()) ? null : start, foodPick: null }),
  seeMeals(date) { S.foodDay = date === today() ? null : date; tab('food'); },
  editProfile() {
    const { cm, born, sex, unit: u } = profile();
    S.form = { unit: u ?? 'cm', ...heightFields(cm), born: born ?? '', sex: sex ?? '', weight: bodyWeight() ? null : { v: '', u: unit('weight') } };
    go('profile');
  },
  heightUnit() {
    const f = S.form;
    Object.assign(f, heightFields(typedHeight(f) ?? undefined), { unit: f.unit === 'cm' ? 'ft' : 'cm' });
    render();
  },
  profileWeightUnit() { const w = S.form.weight; w.u = L.UNITS.weight.find((u) => u !== w.u); rememberUnit('weight', w.u); render(); },
  saveProfile() {
    const f = S.form;
    const cm = typedHeight(f);
    if (cm === null || (cm !== undefined && !(cm >= 100 && cm <= 250))) return fail('Check your height. It should be between 100 and 250 cm (3 ft 4 in and 8 ft 2 in).');
    const born = String(f.born).trim() === '' ? null : L.parseNum(f.born), year = new Date().getFullYear();
    if (born !== null && !(Number.isInteger(born) && born >= year - 110 && born <= year - 5) || (String(f.born).trim() !== '' && born === null)) return fail('Enter the year you were born, such as 1993.');
    const typed = f.weight && String(f.weight.v).trim() !== '';
    const kg = typed ? L.toMetric(f.weight.v, f.weight.u) : null;
    if (typed && !(kg >= 20 && kg <= 400)) return fail('Check your body weight. It should be between 20 and 400 kg.');
    if (cm === undefined && !typed && born === null && !f.sex && !profile().cm) return fail('Enter your height.');
    store.saveSetting('profile', { cm: cm ?? null, born, sex: f.sex || null, unit: f.unit });
    if (typed) store.put('measurements', { id: store.newId(), date: today(), kg, cm: {}, typed: { weight: { ...f.weight } } });
    back();
    toast('Saved');
  },
  newMeasure() { S.form = { id: store.newId(), date: today(), ...Object.fromEntries(MEASURES.map(([k, , kind]) => [k, { v: '', u: unit(kind) }])) }; go('measure'); },
  editMeasure(id) {
    const m = store.one('measurements', id);
    S.form = { id, date: m.date, saved: true, ...Object.fromEntries(MEASURES.map(([k, , kind]) => [k, { ...(m.typed?.[k] ?? { v: '', u: unit(kind) }) }])) };
    go('measure');
  },
  measureUnit(key) {
    const kind = MEASURES.find(([k]) => k === key)[2];
    const f = S.form[key];
    f.u = L.UNITS[kind].find((u) => u !== f.u);
    rememberUnit(kind, f.u);
    render();
  },
  saveMeasure() {
    const f = S.form;
    if (!validDate(f.date)) return fail('Choose a date, up to today.');
    const out = { id: f.id, date: f.date, typed: {}, cm: {} };
    for (const [key, name, kind] of MEASURES) {
      if (String(f[key].v).trim() === '') continue;
      const n = L.toMetric(f[key].v, f[key].u);
      const [low, high] = kind === 'weight' ? [20, 400] : [10, 300];
      if (n === null || n < low || n > high) return fail(`Check ${name.toLowerCase()}. It should be between ${low} and ${high} ${L.UNITS[kind][0]}.`);
      out.typed[key] = f[key];
      if (key === 'weight') out.kg = n; else out.cm[key] = n;
    }
    if (!Object.keys(out.typed).length) return fail('Enter at least one measurement.');
    store.put('measurements', out);
    back();
  },
  deleteMeasure: () => removeWithUndo('measurements', S.form.id, 'Measurement'),

  tutorial: (id) => go('tutorial', { id }),

  // Settings
  goal(id) { store.saveSetting('goal', id); render(); },
  toggleRest: (_, el) => { store.saveSetting('rest', el.checked); if (!el.checked && S.live) delete S.live.rest; },
  newExercise() { S.form = { id: store.newId(), name: '', group: 'Chest', type: 'weight' }; go('exercise'); },
  editExercise(id, under) {
    const e = exercises().get(id);
    S.form = { ...e, was: e.type, saved: true };
    go('exercise', under?.form !== undefined ? { under } : {});
  },
  saveExercise() {
    const { name, group, type, saved } = S.form;
    let { id } = S.form;
    if (!name.trim()) return fail('Give the exercise a name.');
    const cardio = L.isCardio(type);
    if (cardio !== (group === 'Cardio')) return fail(cardio ? 'Choose the Cardio group, or record something else.' : 'For the Cardio group, choose one of the cardio options to record.');
    const same = [...exercises().values()].find((e) => e.id !== id && e.name.toLowerCase() === name.trim().toLowerCase());
    if (same && !same.hidden) return fail(`You already have ${same.name}.`);
    if (same && (saved || !sameKind(type, same.type))) return fail(`You deleted an exercise called ${same.name}. Restore it from Settings, or choose another name.`);
    if (same) id = same.id; // adding a deleted exercise again brings back its history
    store.put('exercises', { id, name: name.trim(), group, type, hidden: false });
    const { adding } = screen();
    back();
    if (adding) act.addExercise(id);
  },
  deleteExercise() {
    const { id } = S.form;
    const old = store.one('exercises', id);
    const { name, group, type } = exercises().get(id);
    store.put('exercises', { id, name, group, type, hidden: true });
    back();
    toast(`${name} deleted`, () => { if (old) store.put('exercises', old); else store.remove('exercises', id); render(); });
  },
  restoreExercise(id) {
    const { name, group, type } = exercises().get(id);
    store.put('exercises', { id, name, group, type, hidden: false });
    render();
    toast(`${name} restored`);
  },
  async backup() {
    problem = '';
    if (store.status.phase !== 'ready') return fail('Your data hasn’t loaded, so there’s nothing to back up yet.');
    const text = JSON.stringify(store.backup());
    const name = `gym-tracker-${today()}.json`;
    const file = new File([text], name, { type: 'application/json' });
    try {
      // The share sheet is the dependable way to save a file from a home screen app.
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else {
        const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') fail('The backup didn’t work. Try again.');
      return;
    }
    store.saveSetting('backup', today());
    render();
    toast('Backup created');
  },
  chooseBackup: () => $('restore').click(),
};

const NEEDS_CONFIRM = new Set(['discard', 'deleteSession', 'deleteRoutine', 'deleteMeal', 'deleteMeasure', 'deleteExercise', 'deleteIngredient']);

function run(el) {
  const name = el.dataset.do;
  const arg = el.dataset.arg ?? '';
  if (NEEDS_CONFIRM.has(name) && armed !== name + arg) {
    armed = name + arg;
    el.textContent = 'Tap again to confirm';
    return;
  }
  armed = null;
  act[name](arg, el);
  if (S.live) keepLive();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-do]');
  if (el && !el.matches('select, input')) run(el);
});
document.addEventListener('change', (e) => {
  if (e.target.matches('select[data-do], input[data-do]')) run(e.target);
});
$('restore').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const found = L.readBackup(await file.text().catch(() => ''));
  if (!found) return fail('That isn’t a gym tracker backup. Choose a file named like gym-tracker-2026-12-27.json.');
  const saved = await store.restore(found.lists);
  problem = found.skipped ? `${found.skipped} entr${found.skipped === 1 ? 'y was' : 'ies were'} damaged and left out.` : '';
  render();
  toast(saved ? `${found.count} entries restored` : 'Restored, but not saved yet');
});
document.addEventListener('input', (e) => {
  const key = e.target.dataset.in;
  if (!key) return;
  if (key === 'search') {
    S.picker.search = e.target.value;
    S.picker.more = undefined;
    $('results').innerHTML = h`${pickerList()}`;
    return;
  }
  if (key === 'howSearch') {
    S.howSearch = e.target.value;
    $('how-results').innerHTML = h`${tutorialList()}`;
    return;
  }
  if (screen().name === 'measure' && key !== 'date') S.form[key].v = e.target.value;
  else setAt(key, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
  // Update the conversion beside the field without redrawing what's being typed in.
  const put = (id, text) => { const el = document.querySelector(`[data-shown="${id}"]`); if (el) el.textContent = text; };
  if (screen().name === 'measure') put(key, key === 'date' ? '' : shown(S.form[key], MEASURES.find(([k]) => k === key)[2]));
  else if (/\.w\.v$/.test(key)) put(key.slice(0, -2), shown(at(key.slice(0, -2)), 'weight'));
  else if (/^items\.\d+\.(min|s|d\.v)$/.test(key)) { const k = key.split('.').slice(0, 2).join('.'); put(k, cardioText(at(k))); }
  if (screen().name === 'exercise' && (key === 'group' || key === 'type')) {
    const f = S.form, cardio = key === 'group' ? f.group === 'Cardio' : L.isCardio(f.type);
    if (key === 'group' && cardio !== L.isCardio(f.type) && !(f.saved && isUsed(f.id))) f.type = cardio ? 'cardio' : 'weight';
    if (key === 'type' && cardio !== (f.group === 'Cardio')) f.group = cardio ? 'Cardio' : 'Chest';
    render();
  }
  if (screen().name === 'meal' && key.startsWith('parts.')) showEstimate();
  if (S.live) keepLive();
});

// --- Start ---

render();
store.start(() => {
  cache = {};
  if (!S.picker && LISTS.has(screen().name)) render(true);
  else drawNotice();
});
navigator.serviceWorker?.register('sw.js').catch(() => {}); // only needed for opening without signal
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  store.flush().then(settle);
  if (LISTS.has(screen().name) && !S.picker) render(true); // the date may have changed
});
