# tasting

Blind Tasting: host a tasting party for beer, food, or anything else. Served at `https://tasting.almostcertian.com`.

1. **Bring.** The host creates a party and shares the 4-letter code, link, or QR code. Guests join and register what they brought. Only the person who brought an entry can see it.
2. **Taste.** The host starts the tasting. Each entry gets a shuffled number, and each guest sees the number to put on their own entry. Everyone rates each number from 1 to 10, with optional notes. Nobody rates their own entry. Everyone can see who has finished.
3. **Reveal.** The reveal unlocks for the host once everyone has rated everything. The host can also reveal early. The results list entries from highest to lowest average score, with who brought each one and everyone's scores.

The host can reopen entries during the tasting (existing numbers stay the same), go back from the reveal to the tasting, or delete the party.

## Profiles

Uses the shared opt-in profiles in `shared/profiles/v1` (copied to `app/profiles.js`; don't edit the copy). A profile is a name plus a sign-in code, and it applies only to this app. Tap your name at the top right to rename, see your sign-in code, or sign out.

## Data

Everything is in one JSON file, `/data/tasting.json`, in the `tasting_data` Docker volume. Parties older than 90 days are removed when the app starts. Back it up with:

```
docker cp tasting-app:/data/tasting.json .
```

## Run it alone

```
cd apps/tasting/app
npm install
node server.js   # http://localhost:3000, data in app/data/
```
