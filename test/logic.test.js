import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../docs/logic.js';
import { STARTERS, mergeExercises } from '../docs/exercises.js';
import { readFileSync } from 'node:fs';
import { household } from '../docs/sizes.js';
import { COOKING, FOODS, estimate, findFoods, grams, parseList, quantity, readRow, searchList, step } from '../docs/foods.js';
import { COMMON_MEALS, closeMeals, findMeals } from '../docs/meals.js';
import { TUTORIALS } from '../docs/tutorials.js';

const lift = (id, date, sets, extra = {}) => ({
  id, date, items: [{ ex: 'bench', type: 'weight', sets: sets.map(([kg, reps, warm]) => ({ kg, reps, warm })) }], ...extra,
});
const run = (id, date, km, sec) => ({ id, date, items: [{ ex: 'run', type: 'cardio', km, sec }] });

test('units convert to metric, with comma or point', () => {
  assert.equal(L.round(L.toMetric('135', 'lb')), 61.2);
  assert.equal(L.toMetric('62,5', 'kg'), 62.5);
  assert.equal(L.round(L.toMetric('3.1', 'mi'), 2), 4.99);
  assert.equal(L.toMetric('400', 'm'), 0.4);
  assert.equal(L.toMetric('10', 'in'), 25.4);
  for (const bad of ['', 'abc', '-5', '1.2.3', null, '1e5']) assert.equal(L.toMetric(bad, 'kg'), null);
});

test('times and pace', () => {
  assert.equal(L.clock(1500), '25:00');
  assert.equal(L.clock(3725), '1:02:05');
  assert.equal(L.clock(L.pace(1500, 5)), '5:00');
  assert.equal(L.pace(100, 0), null);
});

test('weeks start on Monday and cross months and years', () => {
  assert.equal(L.weekStart('2026-12-27'), '2026-12-21');
  assert.equal(L.weekStart('2026-12-28'), '2026-12-28');
  assert.equal(L.weekStart('2027-01-01'), '2026-12-28');
  assert.equal(L.addDays('2028-02-28', 1), '2028-02-29');
});

test('streak crosses the year, survives a week in progress, breaks on a gap', () => {
  const s = ['2026-12-15', '2026-12-22', '2026-12-31'].map((date) => ({ date }));
  assert.equal(L.streak(s, '2027-01-02'), 3);
  assert.equal(L.streak(s, '2027-01-06'), 3);
  assert.equal(L.streak(s, '2027-01-12'), 0);
  assert.equal(L.streak([], '2027-01-12'), 0);
});

test('records: baseline is not flagged, warm-ups are ignored, order does not matter', () => {
  const a = lift('a', '2026-12-01', [[60, 10], [100, 5, true]]);
  const b = lift('b', '2026-12-08', [[62.5, 8], [65, 8]]);
  const c = lift('c', '2026-12-15', [[65, 10]]);
  const r = L.records([c, a, b]);
  assert.equal(r.best.bench.weight.value, 65);
  assert.equal(r.best.bench.weight.reps, 10);
  assert.equal(r.news.a, undefined);
  assert.deepEqual(r.news.b.map((x) => x.value), [65]); // one flag, not one per set
  assert.equal(r.news.c, undefined);
});

test('records are recalculated after an edit or delete', () => {
  const a = lift('a', '2026-12-01', [[60, 10]]);
  const b = lift('b', '2026-12-08', [[70, 8]]);
  assert.equal(L.records([a, b]).best.bench.weight.value, 70);
  assert.equal(L.records([a]).best.bench.weight.value, 60);
  assert.equal(L.records([a, lift('b', '2026-12-08', [[55, 8]])]).news.b, undefined);
});

test('cardio records: longest distance and best pace from 1 km', () => {
  const r = L.records([run('a', '2026-12-01', 5, 1500), run('b', '2026-12-02', 0.2, 30), run('c', '2026-12-03', 4, 1160)]);
  assert.equal(r.best.run.distance.value, 5);
  assert.equal(r.best.run.pace.value, 290);
  assert.deepEqual(r.news.c.map((x) => x.kind), ['pace']);
});

test('coaching at the edges of 8 to 12 reps', () => {
  const tip = (...days) => L.suggest(L.history(days.map((sets, i) => lift(`s${i}`, `2026-12-0${i + 1}`, sets)), 'bench'), 'weight');
  assert.equal(tip([[60, 12], [60, 12]]).kg, 62.5);
  assert.equal(tip([[60, 13], [60, 12]]).kind, 'up');
  assert.equal(tip([[60, 12], [60, 11]]).kind, 'reps');
  assert.equal(tip([[10, 12]]).kg, 11);
  assert.equal(tip([[60, 7]]).kind, 'reps'); // one short session is not enough
  assert.equal(tip([[60, 7]], [[60, 7]]).kind, 'hold');
  assert.equal(tip([[60, 7]], [[60, 8]]).kind, 'reps');
  assert.equal(L.suggest([], 'weight'), null);
  assert.equal(L.suggest([{ sets: [{ sec: 60 }] }], 'time'), null);
});

test('food targets are sensible and never extreme', () => {
  assert.deepEqual(L.targets('muscle', 80), { kcal: 2800, protein: 145 });
  assert.equal(L.targets('fat', 45).kcal, 1500);
  assert.equal(L.targets('muscle', null), null);
});

test('backups restore good entries and leave out damaged ones', () => {
  const good = {
    id: 's1', date: '2026-12-20', start: 1, minutes: 50, name: 'Push', note: '',
    items: [
      { ex: 'bench', name: 'Bench', type: 'weight', sets: [{ w: { v: '135', u: 'lb' }, kg: 61.2, reps: 10, warm: false }] },
      { ex: 'plank', name: 'Plank', type: 'time', sets: [{ sec: 60 }] },
      { ex: 'run', name: 'Run', type: 'cardio', sec: 1500, km: 5, d: { v: '5', u: 'km' } },
    ],
  };
  const file = {
    sessions: [good, { ...good, id: 's2', date: 'yesterday' }, { ...good, id: 's3', items: [{ ex: 'a', name: 'a', type: 'weight', sets: [{ reps: 'x' }] }] }, null],
    routines: [{ id: 'r', name: 'Push', items: [{ ex: 'bench', name: 'Bench', type: 'weight', sets: 3 }] }],
    meals: [{ id: 'm', date: '2026-12-20', name: 'Lunch', kcal: 500, protein: 30, carbs: 50, fat: 10, estimated: true }],
    measurements: [{ id: 'b', date: '2026-12-20', kg: 80, typed: { weight: { v: '80', u: 'kg' } }, cm: {} }],
    reviews: [{ id: 'old' }],
    settings: [{ id: 'goal', value: 'strength' }, { id: 'units', value: { weight: 'stone' } }, { id: 'backup', value: '2026-01-01' }],
  };
  const r = L.readBackup(JSON.stringify(file));
  assert.deepEqual(r.lists.sessions, [good]);
  assert.equal(r.count, 4);
  assert.equal(r.skipped, 3);
  assert.deepEqual(r.lists.settings.map((s) => s.id), ['goal']);
  assert.equal(r.lists.reviews, undefined);
  for (const bad of ['', 'hello', '[]', '{}', '{"sessions":5}']) assert.equal(L.readBackup(bad), null);
});

test('65 starter exercises with unique ids, which can be renamed or hidden', () => {
  assert.equal(STARTERS.length, 65);
  assert.equal(new Set(STARTERS.map((e) => e.id)).size, 65);
  const all = mergeExercises([{ id: 'plank', name: 'My plank' }, { id: 'x', name: 'New', group: 'Core', type: 'weight' }]);
  assert.equal(all.size, 66);
  assert.equal(all.get('plank').type, 'time');
  assert.equal(all.get('plank').name, 'My plank');
});

test('body weight sets count reps, and an added weight later is not compared with them', () => {
  const squat = (id, date, kg, reps, bw) => ({ id, date, items: [{ ex: 'squat', type: 'weight', bw, sets: [{ kg, reps }] }] });
  const r = L.records([squat('a', '2026-12-01', 0, 10, true), squat('b', '2026-12-08', 0, 14, true), squat('c', '2026-12-15', 20, 8)]);
  assert.deepEqual(r.news.b.map((x) => [x.kind, x.value]), [['reps', 14]]);
  assert.equal(r.news.c, undefined);
  assert.match(L.suggest(L.history([squat('a', '2026-12-01', 0, 12, true)], 'squat'), 'body').text, /harder version/);
});

test('weekly totals: 12 weeks, gym visits and cardio kept apart, across the new year', () => {
  const list = [
    { ...lift('a', '2026-12-28', [[60, 10], [100, 5, true]]), minutes: 50 },
    { ...lift('b', '2027-01-03', [[50, 10]]) },
    { ...lift('c', '2026-12-27', [[50, 10]]), minutes: 30 },
    { ...run('d', '2027-01-02', 5, 1500), minutes: 40 },
    { id: 'e', date: '2027-01-01', minutes: 60, items: [...lift('x', '', [[10, 10]]).items, { ex: 'stairs', type: 'cardiotime', sec: 600 }] },
    lift('old', '2026-10-11', [[1, 1]]),
  ];
  const gym = L.weekly(list, '2027-01-02', 'gym');
  assert.equal(gym.length, 12);
  assert.equal(gym[0].start, '2026-10-12');
  assert.deepEqual([gym.at(-1).start, gym.at(-1).end], ['2026-12-28', '2027-01-03']);
  assert.deepEqual([gym.at(-1).workouts, gym.at(-1).sec, gym.at(-1).kg, gym.at(-1).untimed], [3, 6600, 1200, 1]);
  assert.equal(gym.at(-2).sec, 1800);
  assert.equal(gym.reduce((n, w) => n + w.workouts, 0), 4);
  const cardio = L.weekly(list, '2027-01-02', 'cardio').at(-1);
  assert.deepEqual([cardio.km, cardio.sec, cardio.paced], [5, 2100, 1500]);
});

test('streak achievements go to the first workout of each week', () => {
  const s = ['2026-12-15', '2026-12-22', '2026-12-24', '2026-12-31', '2027-01-13'].map((date, i) => ({ id: `s${i}`, date }));
  assert.deepEqual(L.streakNews(s), { s1: 2, s3: 3 });
});

test('durations read like 52m or 1h 5m', () => {
  assert.deepEqual([3120, 3900, 1931, 0].map(L.duration), ['52m', '1h 5m', '32m 11s', '0m']);
});

test('meal estimates: pieces, serve size, cooking and sauces', () => {
  const plate = [{ food: 'salmon', qty: 1, unit: 'fillet' }, { food: 'sweet-potato', qty: 0.5, unit: 'sweet potato' }];
  // 150 g salmon at 206 kcal and 100 g sweet potato at 90 kcal
  assert.deepEqual([estimate(plate).kcal, estimate(plate).protein], [400, 35]);
  assert.equal(estimate(plate, 'average', 'baked').kcal, 450);
  assert.ok(estimate(plate, 'small').kcal < 400 && estimate(plate, 'large').kcal > 400);
  const oil = { food: 'olive-oil', qty: 1, unit: 'tbsp' };
  assert.equal(estimate([...plate, oil], 'average', 'fried').kcal, estimate([...plate, oil]).kcal); // oil counted once
  assert.ok(estimate([...plate, oil], 'average', 'deepfried').kcal > estimate([...plate, oil]).kcal);
  assert.equal(grams({ food: 'salmon', qty: 200, unit: 'g' }, 'large'), 200);
  assert.equal(grams({ food: 'white-rice', qty: 1, unit: 'cup' }, 'large'), 160);
  assert.equal(estimate([{ name: 'Kimchi', kcal: 20, protein: 1 }, { food: 'gone', qty: 1, unit: 'x' }], 'large', 'fried').kcal, 20);
});

test('quantities step up by quarters then whole numbers, and down by halves then quarters', () => {
  assert.deepEqual([1, 0.75, 0.25, 1.5].map((n) => step(n, false)), [0.75, 0.5, 0.25, 1]);
  assert.deepEqual([0.5, 1, 1.5].map((n) => step(n, true)), [0.75, 2, 2]);
  assert.deepEqual([0.5, 1, 1.5, 12].map(quantity), ['½', '1', '1½', '12']);
});

test('the food table is complete and searchable', () => {
  assert.ok(FOODS.size > 150);
  for (const f of FOODS.values()) {
    assert.ok(f.kcal >= 0 && f.kcal <= 900 && f.protein <= 100 && Object.values(f.units).every((g) => g > 0), f.name);
    assert.ok(f.protein * 4 <= f.kcal * 1.1 + 5, `${f.name}: more protein than its calories allow`);
  }
  const first = (text, kind = 'food') => findFoods(text, kind).map((f) => f.name);
  assert.deepEqual(first('eggs').slice(0, 2), ['Egg', 'Egg white']);
  assert.deepEqual(first('fries'), ['Hot chips']);
  assert.deepEqual(first('sweet potatoes'), ['Sweet potato', 'Sweet potato chips']);
  assert.deepEqual(first('strawberry'), ['Strawberries']);
  assert.ok(first('basil', 'extra').includes('Fresh herbs'));
  assert.deepEqual(first('zzz'), []);
  assert.equal(COOKING.none[1], 0);
});

test('every strength exercise has a tutorial', () => {
  assert.deepEqual(STARTERS.filter((e) => e.group !== 'Cardio').map((e) => e.id).sort(), [...TUTORIALS.keys()].sort());
});

test('backups keep new meals, old meals with carbs and fat, and body weight sets', () => {
  const meal = { date: '2026-12-20', name: 'Lunch', kcal: 500, protein: 30 };
  const file = {
    sessions: [{ id: 's', date: '2026-12-20', name: 'Legs', items: [{ ex: 'squat', name: 'Squat', type: 'weight', bw: true, sets: [{ w: { v: '', u: 'kg' }, kg: 0, reps: 10 }] }] }],
    meals: [{ id: 'a', ...meal, carbs: 50, fat: 10 }, { id: 'b', ...meal, serve: 'large', cook: 'baked', parts: [{ food: 'salmon', qty: 1, unit: 'fillet' }, { name: 'Kimchi', kcal: 20, protein: 1 }] }, { id: 'c', ...meal, parts: [{ food: 'salmon' }] }],
    savedMeals: [{ id: 'd', name: 'Toast', kcal: 200, protein: 8 }],
  };
  const r = L.readBackup(JSON.stringify(file));
  assert.deepEqual(r.lists.meals.map((m) => m.id), ['a', 'b']);
  assert.equal(r.lists.savedMeals.length, 1);
  assert.deepEqual(r.lists.sessions, file.sessions);
});

const full = (name) => parseList(readFileSync(new URL(`../docs/data/${name}.txt`, import.meta.url), 'utf8'));

test('the full food lists are large, and every line is believable', () => {
  const foods = full('foods'), products = full('products');
  assert.ok(foods.rows.length > 1500 && products.rows.length > 50000);
  for (const row of [...foods.rows, ...products.rows]) {
    const f = readRow(row);
    const ok = f.name && f.kcal >= 0 && f.kcal <= 905 && f.protein >= 0 && f.protein <= 105 && f.protein * 4 <= f.kcal * 1.35 + 25 && Object.entries(f.units).every(([u, g]) => u && g > 0 && g <= 5000);
    assert.ok(ok, row);
  }
});

test('searching the full lists', () => {
  const products = full('products'), foods = full('foods');
  const names = (list, text, n = 10) => searchList(list, text, n).hits.map((i) => readRow(list.rows[i]).name);
  assert.ok(names(products, 'weetbix').some((n) => /weet-?bix/i.test(n)));
  assert.ok(names(products, 'coke zero').every((n) => /co(ke|la).*zero|zero.*co(ke|la)/i.test(n)));
  assert.ok(names(products, 'tim tam').every((n) => /tim ?tam/i.test(n)));
  assert.ok(names(products, 'chobani yogurt').length > 5);
  for (const store of ['coles', 'woolworths']) assert.ok(searchList(products, store).total > 1000, store);
  assert.ok(names(foods, 'grilled beef steak').every((n) => /beef.*steak.*grilled/i.test(n)));
  assert.equal(names(foods, 'egg').some((n) => /eggplant/i.test(n)), false);
  assert.deepEqual(searchList(products, 'qqqq'), { total: 0, hits: [] });
  assert.equal(searchList(products, '  ').total, 0);
});

test('foods from the full lists work in estimates and backups', () => {
  const item = readRow('Test bar\t400\t30\tserving=60\tpack=300');
  assert.equal(estimate([{ item, qty: 1, unit: 'serving' }], 'large', 'fried').kcal, 240);
  assert.equal(estimate([{ item, qty: 50, unit: 'g' }]).protein, 15);
  const steak = readRow('Beef, steak, raw\t150\t22\tserve=150\t+');
  const oil = readRow('Cobram Olive Oil\t820\t0\tserving=20', 'extra');
  assert.equal(estimate([{ item: steak, qty: 1, unit: 'serve' }], 'average', 'fried').kcal, 280);
  assert.equal(estimate([{ item: steak, qty: 1, unit: 'serve' }, { item: oil, qty: 1, unit: 'serving' }], 'average', 'fried').kcal, 390);
  const meal = { id: 'a', date: '2026-12-20', name: 'Bar', kcal: 240, protein: 18, parts: [{ item, qty: 1, unit: 'serving' }] };
  const r = L.readBackup(JSON.stringify({ sessions: [], meals: [meal, { ...meal, id: 'b', parts: [{ item: { name: 'x' }, qty: 1, unit: 'g' }] }] }));
  assert.deepEqual(r.lists.meals, [meal]);
});

test('edited and deleted ingredients', () => {
  const list = parseList('Oat Milk\t48\t1\nOat Milk Barista\t60\t1');
  assert.deepEqual(searchList(list, 'oat milk', 9, new Set(['Oat Milk'])), { total: 1, hits: [1] });
  const food = { id: 'products:Oat Milk', name: 'My oat milk', kind: 'food', kcal: 50, protein: 1.5, units: { serving: 250, g: 1 }, cooked: false, hidden: false };
  const r = L.readBackup(JSON.stringify({ sessions: [], foods: [food, { ...food, id: 'x', kcal: 'lots' }, { ...food, id: 'y', kind: 'other' }] }));
  assert.deepEqual(r.lists.foods, [food]);
  assert.equal(r.skipped, 2);
});

test('products are measured the way people eat them', () => {
  const units = (row) => household(readRow(row));
  const first = (row) => Object.entries(units(row))[0];
  assert.deepEqual(first('Coles White Sourdough\t250\t9'), ['slice', 50]);
  assert.deepEqual(first('Helga\'s Wholemeal Bread\t245\t10\tserving=76'), ['slice', 38]); // two slices on the label
  assert.deepEqual(first('Rye Sourdough\t221\t8\tslice=45\tpack=550'), ['slice', 45]);
  assert.equal(units('Rye Sourdough\t221\t8\tslice=45\tpack=550').loaf, 550);
  assert.deepEqual(first('Heinz Baked Beans\t90\t5\tpack=300'), ['tin', 300]);
  assert.deepEqual(first('Red Kidney Beans\t110\t8\tpack=400'), ['tin', 240]); // drained
  assert.equal(first('Sanitarium Weet-Bix\t353\t12.4\tserving=33\tpack=1200')[1], 16.5);
  assert.equal(first('Coles Full Cream Milk\t63\t3.4\tserving=250\tpack=3000')[0], 'glass');
  assert.equal(first('White sandwich sliced bread\t250\t9')[0], 'slice');
  assert.equal(first('Sourdough Crackers\t420\t11')[0], 'cracker');
  assert.equal(first('Peanut Butter Cookies\t480\t8')[0], 'biscuit');
  assert.equal(first('Something Unknown\t200\t5\tserving=45')[0], 'serving');
  assert.equal(first('Something Unknown\t200\t5')[0], 'serve');
  for (const row of full('products').rows) {
    const u = Object.entries(household(readRow(row)));
    assert.ok(u.length > 1 && u[0][0] !== 'g' && u.at(-1)[0] === 'g' && u.every(([, n]) => n > 0 && n <= 5000), row);
  }
});

test('part of a tin, and old meals that only had grams', () => {
  assert.equal(estimate([{ food: 'baked-beans', qty: 0.25, unit: 'tin' }], 'large').kcal, 95); // the tin doesn't grow with the serve size
  assert.equal(quantity(4 / 12), '⅓');
  assert.equal(quantity(1 + 8 / 12), '1⅔');
  assert.equal(quantity(0.25), '¼');
  const item = readRow('Sourdough\t250\t9');
  assert.equal(estimate([{ item, qty: 100, unit: 'g' }]).kcal, 250);
  assert.equal(estimate([{ item, qty: 1, unit: 'slice' }]).kcal, 125);
});

test('a week of eating', () => {
  const meal = (date, kcal, protein) => ({ date, kcal, protein });
  const meals = [meal('2026-12-28', 1000, 50), meal('2026-12-28', 1200, 70), meal('2026-12-30', 1800, 100), meal('2026-12-31', 300, 10), meal('2026-12-27', 9000, 9)];
  const w = L.foodWeek(meals, '2026-12-28', '2026-12-31');
  assert.deepEqual(w.days.map((d) => d.kcal), [2200, 0, 1800, 300, 0, 0, 0]);
  assert.equal(w.days[6].date, '2027-01-03');
  assert.deepEqual([w.kcal, w.protein, w.logged, w.withoutToday], [2000, 110, 3, true]); // today isn't finished
  assert.equal(L.foodWeek(meals, '2026-12-28', '2027-01-05').withoutToday, false);
  assert.equal(L.foodWeek([meal('2026-12-28', 500, 20)], '2026-12-28', '2026-12-28').kcal, 500); // only today so far
  assert.equal(L.foodWeek([], '2026-12-28', '2026-12-28').kcal, null);
});

test('calories burned', () => {
  const near = (a, b, by = 0.05) => assert.ok(Math.abs(a - b) <= b * by, `${a} should be near ${b}`);
  const weights = [{ date: '2026-01-01', kg: 80 }, { date: '2026-06-01', cm: { waist: 80 } }, { date: '2026-12-01', kg: 75 }];
  const cardio = (ex, km, sec, date = '2026-02-01') => ({ date, items: [{ ex, name: ex, type: 'cardio', km, sec }] });
  // Without a height: METs x kg x hours. 10 km/h is about 10.5 METs, 5 km/h walking about 3.4.
  near(L.burned(cardio('outdoor-run', 10, 3600), weights).total, 10.5 * 80);
  near(L.burned(cardio('treadmill-walk', 5, 3600), weights).total, 3.4 * 80);
  near(L.burned(cardio('outdoor-run', 10, 3600, '2026-12-20'), weights).total, 10.5 * 75); // weight at the time
  near(L.burned(cardio('outdoor-run', 10, 3600, '2025-01-01'), weights).total, 10.5 * 80); // before the first weight
  assert.equal(L.burned(cardio('outdoor-run', 10, 3600), []), null);
  assert.equal(L.burned(cardio('outdoor-run', 0, 0), weights).total, 0);
  // Body size: taller, younger and male use more.
  const rest = (p) => L.restingHour(80, p, 2026) * 24;
  assert.equal(rest({ cm: 180, born: 1996, sex: 'male' }), 1780);
  assert.equal(rest({ cm: 180, born: 1996, sex: 'female' }), 1614);
  assert.ok(rest({ cm: 190 }) > rest({ cm: 170 }));
  // Faster is always harder.
  for (const ex of ['outdoor-run', 'treadmill-walk', 'stationary-bike', 'rowing-machine']) {
    const efforts = [4, 6, 9, 12, 16, 22, 40].map((kmh) => L.cardioEffort({ ex, km: kmh, sec: 3600 }));
    assert.ok(efforts.every((e, i) => e >= 1 && e <= 22 && (i === 0 || e >= efforts[i - 1])), `${ex} ${efforts}`);
  }
  // Lifting: more sets in the same time is harder; a workout left running doesn't count for hours.
  const gym = (n, minutes) => ({ date: '2026-02-01', minutes, items: [{ ex: 'x', type: 'weight', sets: Array(n).fill({ kg: 50, reps: 10 }) }] });
  const burn = (n, m) => L.burned(gym(n, m), weights).total;
  assert.ok(burn(20, 60) > burn(10, 60));
  near(burn(20, 60), 5.4 * 80);
  assert.equal(burn(10, 600), burn(10, 80));
  assert.equal(burn(10, null), burn(10, 30));
  const both = { ...gym(12, 60), items: [...gym(12).items, cardio('outdoor-run', 2.5, 900).items[0]] };
  const b = L.burned(both, weights);
  assert.equal(b.total, b.strength + b.cardio);
  near(b.strength, L.burned(gym(12, 45), weights).total);
  const burnOf = (s) => L.burned(s, weights);
  assert.equal(Math.round(L.weekly([both], '2026-02-01', 'gym', 12, burnOf).at(-1).burned), Math.round(b.total));
  assert.equal(Math.round(L.weekly([both], '2026-02-01', 'cardio', 12, burnOf).at(-1).burned), Math.round(b.cardio));
});

test('height and age survive a backup, and bad ones are left out', () => {
  const read = (value) => L.readBackup(JSON.stringify({ sessions: [], settings: [{ id: 'profile', value }] })).lists.settings.length;
  assert.equal(read({ cm: 180, born: 1990, sex: 'female', unit: 'ft' }), 1);
  assert.equal(read({ cm: 180, born: null, sex: null, unit: 'cm' }), 1);
  for (const bad of [{ cm: 5 }, { cm: 'tall' }, { cm: 180, sex: 'x' }, null]) assert.equal(read(bad), 0);
});

test('common meals', () => {
  assert.ok(COMMON_MEALS.length > 400);
  assert.equal(new Set(COMMON_MEALS.map((m) => m.name)).size, COMMON_MEALS.length);
  for (const m of COMMON_MEALS) {
    for (const p of m.parts) assert.ok(FOODS.get(p.food)?.units[p.unit] > 0 && p.qty > 0 && Number.isInteger(p.qty * 4), `${m.name}: ${JSON.stringify(p)}`);
    const { kcal, protein } = estimate(m.parts);
    assert.ok(kcal >= 30 && kcal <= 1500 && protein >= 0 && protein <= 100, `${m.name}: ${kcal} kcal, ${protein} g`);
    assert.ok(estimate(m.parts, 'large').kcal >= kcal, m.name); // cups, spoons and scoops stay the same
  }
  const first = (text) => findMeals(text)[0]?.name;
  assert.equal(first('chicken parma'), 'Chicken parma, chips and salad');
  assert.equal(first('Parmi'), 'Chicken parma, chips and salad');
  assert.equal(first('a sausage pasta'), 'Sausage pasta');
  assert.equal(first('spag bol'), 'Spaghetti bolognese');
  assert.equal(first('shepherds pie'), 'Shepherd’s pie');
  assert.equal(first('weetbix'), 'Weet-Bix and milk');
  assert.equal(first('crab aglio e olio'), 'Crab aglio e olio');
  assert.equal(first('teriyaki chicken sushi'), 'Teriyaki chicken sushi, 2 rolls');
  assert.equal(first('salmon avocado sushi'), 'Salmon and avocado sushi, 2 rolls');
  assert.equal(first('nicoise'), 'Niçoise salad');
  assert.equal(first('zzz'), undefined);
  assert.equal(closeMeals('zzz').length, 0);
  assert.equal(closeMeals('dragon sushi')[0].name, 'Teriyaki chicken sushi, 2 rolls');
});
