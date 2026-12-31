# Gym tracker

A personal, phone-first gym tracker: workouts, routines, cardio, exercise tutorials, meal estimates, weekly progress and records.

It's a web app you add to your home screen. It works without signal, and everything you log stays on your phone. There is no account, server or tracking, and no workout data in this repository.

## Host it

In the repository's settings, open Pages. Deploy from the `main` branch and the `/docs` folder.

## Install it on an iPhone

Open the address in Safari, tap Share, then Add to Home Screen. Open Gym from there. Safari and the home screen app keep separate data, so log workouts only in the home screen app.

Use Settings, then Back up my data, now and then. Deleting the app deletes what's in it.

## Change it

Plain JavaScript with no dependencies. The app is in `docs/`:

- `app.js`: screens and actions
- `ui.js`: safe HTML templates, icons and charts
- `logic.js`: units, calories burned, weekly totals, records, streaks, suggestions, targets and backup checks
- `store.js`: saved data (IndexedDB)
- `exercises.js`: the starter exercises
- `tutorials.js` and `img/`: how to do each strength exercise
- `foods.js`: typical food values and the meal estimate. Saved meals refer to foods by name, so don't rename them
- `meals.js`: common meals, made up of the foods in `foods.js`
- `sizes.js`: everyday sizes for products, such as a slice, tin or glass
- `data/`: the full food lists, made by `tools/build_foods.py`. See `docs/data/LICENSE.md`
- `icon-*.png`, `apple-touch-icon.png`: made from `tools/icon.html`
- `sw.js`: the offline copy

After changing a file, run these. The first updates the offline copy's version, without which phones keep the old app.

    npm run stamp
    npm test

Keep the saved fields stable, or convert old entries, so existing data still loads.

The Barlow fonts are under the SIL Open Font License, in `docs/fonts/LICENSE`.

The exercise drawings are adapted from Everkinetic and Workout Guide, under CC BY-SA 4.0. See `docs/img/LICENSE.md`.
