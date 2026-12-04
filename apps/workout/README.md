# workout

Workout Log: a phone-first, tap-only tracker for Cory's home gym. Served at `https://workout.almostcertian.com`.

- **Workout:** one card per exercise, grouped by equipment. Each card holds where Cory is currently at (weight, reps, and sets; or time and distance). Tap Edit to change it with buttons. Tap the cards done today, then "Save workout" records them with their current values.
- **History:** every day saved, or one exercise over time (top set per day).
- New exercises and hiding unused ones are at the bottom of the Workout screen. Rename is in each card's Edit panel (history follows the new name).

## Equipment

Set at the top of `app/public/app.js`:

- Dumbbells: 10 to 80 lb per dumbbell in 10 lb steps, plus 0 to 4 magnetic 1.25 lb add-ons.
- Barbell: 35 lb bar, up to 255 lb total, in 5 lb steps. Shows the load per side.
- Treadmill and rower: each card tracks minutes or distance (mi for the treadmill, m for the rower), picked in Edit.

## Exercises

Defaults (seeded in `app/server.js`): dumbbell bench press, incline press, curls, shoulder press, lunges; barbell squat, deadlift, overhead press, bent-over row; bench dips (reps only); treadmill; rower. A one-time migration in `server.js` moved bench press to dumbbells and added incline press and bench dips to existing data.

## Data

Each exercise's current values are stored on the exercise (`current`). The first time a card is shown, they start from the last workout that included it.


`app/server.js` keeps everything in one JSON file, `/data/workouts.json`, in the `workout_data` Docker volume, so history survives rebuilds and syncs across devices. Back it up with:

```
docker cp workout-app:/data/workouts.json .
```

## Passcode (optional)

Off by default: anyone with the link can see and edit the log. To turn it on, create `apps/workout/.env` on the server (git-ignored) with one line:

```
WORKOUT_PASSCODE=pick-something
```

then run `~/dumb-ideas/scripts/deploy.sh --force` in Ubuntu (or wait for the next commit to main). Each device asks once and remembers it. Delete the file and redeploy to turn it off. After 10 wrong tries an address is locked out for 15 minutes.

## Run it alone

```
cd apps/workout/app
node server.js   # http://localhost:3000, data in app/data/
```
