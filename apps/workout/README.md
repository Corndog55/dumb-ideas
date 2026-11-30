# workout

Workout Log: a phone-first, tap-only tracker for Cory's home gym. Served at `https://workout.almostcertian.com`.

- **Log:** start a routine or add exercises, then pick the weight and reps with buttons and tap "Log set". Each exercise starts at the weight and reps used last time. ‹ and › change the day, so a missed day can be filled in later.
- **Routines:** named lists of exercises in order. Also where exercises are added or hidden.
- **History:** every day logged, or one exercise over time (top set per day).

## Equipment

Set at the top of `app/public/app.js`:

- Dumbbells: 10 to 80 lb per dumbbell in 10 lb steps, plus 0 to 4 magnetic 1.25 lb add-ons.
- Barbell: 35 lb bar, up to 255 lb total, in 5 lb steps. Shows the load per side.
- Treadmill: time (min), distance (mi), incline (%). Rower: time (min), distance (m).

## Data

`app/server.js` keeps everything in one JSON file, `/data/workouts.json`, in the `workout_data` Docker volume, so history survives rebuilds and syncs across devices. Back it up with:

```
docker cp workout-app:/data/workouts.json .
```

## Passcode (optional)

Off by default: anyone with the link can see and edit the log. To turn it on, create `apps/workout/.env` on the server (git-ignored) with one line:

```
WORKOUT_PASSCODE=pick-something
```

then run `scripts/deploy.ps1 -Force` (or wait for the next commit to main). Each device asks once and remembers it. Delete the file and redeploy to turn it off. After 10 wrong tries an address is locked out for 15 minutes.

## Run it alone

```
cd apps/workout/app
node server.js   # http://localhost:3000, data in app/data/
```
