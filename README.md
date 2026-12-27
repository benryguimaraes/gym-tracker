# Gym tracker

A personal, phone-first gym tracker: workouts, routines, cardio, food, records, charts and coaching.

It runs as a private Claude artifact. Data syncs through the artifact's storage, and meal estimates and reviews use the viewer's Claude account. There is no server or build step.

## Files

- `public/index.html`, `styles.css`: the page and its look
- `public/app.js`: screens and actions
- `public/ui.js`: safe HTML templates, icons and charts
- `public/logic.js`: units, records, streaks, coaching and targets
- `public/store.js`: saved data, with an outbox for lost signal
- `public/exercises.js`: the starter exercises

## Test

    npm test

## Publish

Publish everything in `public/` to the artifact. It must declare these capabilities:

    { "db": {}, "user": {}, "sample": {}, "downloads": true, "ui": { "claims": "all" } }

Saved data lives under `data/users/<id>/lists/`. Keep the list names and fields stable, or convert old entries, so existing data still loads.
