import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../public/logic.js';
import { STARTERS, mergeExercises } from '../public/exercises.js';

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

test("Claude's numbers are checked before use", () => {
  const ok = { name: 'Chicken rice', kcal: 720.4, protein: 45, carbs: 80, fat: 20 };
  assert.equal(L.checkMeal(ok).kcal, 720);
  for (const bad of [null, 'x', {}, { ...ok, kcal: '720' }, { ...ok, fat: -1 }, { ...ok, kcal: 99999 }, { ...ok, protein: NaN }]) assert.equal(L.checkMeal(bad), null);
  assert.equal(L.checkReview({ summary: 'x', suggestions: [] }), null);
  assert.equal(L.checkReview({ summary: 'Good', suggestions: [{ title: 'a', detail: 'b' }, { title: 1 }] }).tips.length, 1);
});

test('the review covers only the last four weeks', () => {
  const data = L.reviewData({
    sessions: [lift('old', '2026-10-01', [[50, 10]]), lift('new', '2026-12-20', [[60, 10]])],
    meals: [{ date: '2026-12-20', kcal: 500, protein: 30 }, { date: '2026-12-20', kcal: 700, protein: 40 }],
    measurements: [], goal: 'muscle', target: null, today: '2026-12-27', nameOf: () => 'Bench',
  });
  assert.equal(data.sessions.length, 1);
  assert.deepEqual(data.sessions[0].exercises[0].sets, ['60kg x 10']);
  assert.equal(data.food.averageKcal, 1200);
});

test('65 starter exercises with unique ids, which can be renamed or hidden', () => {
  assert.equal(STARTERS.length, 65);
  assert.equal(new Set(STARTERS.map((e) => e.id)).size, 65);
  const all = mergeExercises([{ id: 'plank', name: 'My plank' }, { id: 'x', name: 'New', group: 'Core', type: 'weight' }]);
  assert.equal(all.size, 66);
  assert.equal(all.get('plank').type, 'time');
  assert.equal(all.get('plank').name, 'My plank');
});
