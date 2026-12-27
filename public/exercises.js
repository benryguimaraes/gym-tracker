// Starter exercises. type: weight | body (added weight optional) | time | cardio | cardiotime (no distance)
const groups = {
  Chest: ['Barbell bench press', 'Incline barbell bench press', 'Dumbbell bench press', 'Incline dumbbell press', 'Machine chest press', 'Cable fly', 'Pec deck', 'Push-up', 'Chest dip'],
  Back: ['Deadlift', 'Pull-up', 'Chin-up', 'Lat pulldown', 'Barbell row', 'Single-arm dumbbell row', 'Seated cable row', 'T-bar row', 'Straight-arm pulldown'],
  Shoulders: ['Barbell overhead press', 'Seated dumbbell shoulder press', 'Machine shoulder press', 'Dumbbell lateral raise', 'Cable lateral raise', 'Rear delt fly', 'Face pull', 'Shrug'],
  Biceps: ['Barbell curl', 'Dumbbell curl', 'Hammer curl', 'Preacher curl', 'Cable curl'],
  Triceps: ['Triceps pushdown', 'Overhead triceps extension', 'Skull crusher', 'Close-grip bench press', 'Bench dip'],
  Quads: ['Back squat', 'Front squat', 'Goblet squat', 'Leg press', 'Hack squat', 'Leg extension', 'Bulgarian split squat', 'Walking lunge'],
  'Hamstrings and glutes': ['Romanian deadlift', 'Lying leg curl', 'Seated leg curl', 'Hip thrust', 'Glute bridge', 'Cable kickback', 'Hip abduction machine'],
  Calves: ['Standing calf raise', 'Seated calf raise'],
  Core: ['Plank', 'Hanging leg raise', 'Cable crunch', 'Ab wheel rollout', 'Russian twist'],
  Cardio: ['Treadmill run', 'Treadmill walk', 'Outdoor run', 'Stationary bike', 'Rowing machine', 'Elliptical', 'Stair climber'],
};
const body = new Set(['Push-up', 'Chest dip', 'Pull-up', 'Chin-up', 'Bench dip', 'Hanging leg raise', 'Ab wheel rollout']);

export const GROUPS = Object.keys(groups);
export const STARTERS = GROUPS.flatMap((group) => groups[group].map((name) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, '-'),
  name,
  group,
  type: name === 'Stair climber' ? 'cardiotime' : group === 'Cardio' ? 'cardio' : name === 'Plank' ? 'time' : body.has(name) ? 'body' : 'weight',
})));

// Saved exercises either add a new one or change a starter with the same id (rename, hide).
export function mergeExercises(saved) {
  const all = new Map(STARTERS.map((e) => [e.id, e]));
  for (const e of saved) all.set(e.id, { ...all.get(e.id), ...e });
  return all;
}
