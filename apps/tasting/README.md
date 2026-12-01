# tasting

Blind Tasting: host a tasting party for beer, food, or anything else. Served at `https://tasting.almostcertian.com`.

1. **Bring.** The host creates a party and shares the 4-letter code, link, or QR code. Guests join and register what they brought. Only the person who brought an entry can see it. The host can limit how many entries each person brings (1 to 5, or no limit); lowering it later keeps entries already made.
2. **Taste.** The host starts the tasting. Each entry gets a shuffled number, and each guest sees the number to put on their own entry. Everyone rates each number from 1 to 10, with optional notes. Nobody rates their own entry. Everyone can see who has finished.
3. **Reveal.** The reveal unlocks for the host once everyone has rated everything. The host can also reveal early. The results list entries from highest to lowest average score, with who brought each one and everyone's scores.

## TV screen

`#/tv/<CODE>` is a public, read-only screen for casting to a TV ("Open the TV screen" on the party page). It needs no sign-in and updates every 3 seconds. Before tasting it shows the join code and who has registered. During tasting it shows each number with how many people still have to rate it; once every score is in it tells the host to reveal when ready. Before the reveal it never shows what an entry is or who brought it. At the reveal it counts up from last place to the winner.

## Sharing

After the reveal, everyone who rated gets "Share my scores" and the host gets "Share the results". Each makes a 1080x1350 picture in the browser (`app/public/share.js`) and opens the phone's share sheet, so it can go to any app. Where a browser can't share files, the picture downloads instead. Nothing is shared before the reveal.

The host can reopen entries during the tasting (existing numbers stay the same), go back from the reveal to the tasting, or delete the party.

## Profiles

Uses the shared opt-in profiles in `shared/profiles/v2` (copied to `app/profiles.js`; don't edit the copy). A profile is a name, an avatar (photo or emoji), and a sign-in code, and it applies only to this app. Tap your name at the top right to change your avatar or name, see your sign-in code, or sign out.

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
