# knowme

How Well Do You Know Me: a party game for couples. Served at `https://knowme.almostcertian.com`.

1. **Join.** One person starts a game and shares the 4-letter code, link, or QR code. Everyone joins on their own phone with a profile, then taps their partner. Any number of couples can play (up to 40 people).
2. **Answer.** Each question is multiple choice, and everyone answers it twice: once for themselves, and once as they think their partner will. Nothing shows until everyone has locked in.
3. **Hold up your guess** (on by default; the host can turn it off). Each phone shows its guess in big letters to turn around and show your partner.
4. **Results.** Each right guess is a point, so a couple can win 2 per question. The final screen ranks the couples, shows who knew whom better, and lists what each couple missed.

The host picks 5, 10, 15 or 20 questions and which packs to use. During a game the host can swap a question, stop waiting for someone (missing answers score nothing), or end early. If the host leaves, someone still in the game takes over. If the host just disappears, everyone else gets a "Take over" button after 45 seconds. "Play again" keeps the couples.

The server remembers which questions each player has been asked, across games. A game uses questions none of its players has seen. When the chosen packs run out of those, it repeats the ones asked longest ago.

People without a partner can watch.

## Sharing

"Share the results" on the final screen makes a 1080x1350 picture in the browser (`app/public/share.js`) and opens the phone's share sheet. Where a browser can't share files, the picture downloads instead. It shows names, avatars and scores, never anyone's answers.

## TV screen

`#/tv/<CODE>` is a public, read-only screen for casting to a TV. It shows the join code, then each question with who has answered, then the reveal and scores. It never sends an answer before the reveal.

## Questions

All in `app/questions.js`, grouped in packs. The notes at the top explain the format. The Spicy pack is flirty, not explicit, and stays off until the host turns it on. Edits apply to new games; a game in progress keeps its own copy.

## Profiles

Uses the shared opt-in profiles in `shared/profiles/v2` (copied to `app/profiles.js`; don't edit the copy). Profiles here apply only to this app.

## Data

Everything is in one JSON file, `/data/knowme.json`, in the `knowme_data` Docker volume. Games older than 90 days are removed when the app starts.

## Run it alone

```
cd apps/knowme/app
npm install
node server.js   # http://localhost:3000, data in app/data/
```
