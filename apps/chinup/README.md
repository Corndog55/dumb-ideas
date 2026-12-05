# chinup

Chin Up, the party guessing game. Served at `https://chinup.almostcertian.com`.

The game is static files in `app/public/`; `app/server.js` only serves them. Scores and settings stay in each player's browser (localStorage).

| File | What's in it |
| --- | --- |
| `index.html` | The screens (markup only) |
| `style.css` | Styles |
| `decks.js` | Every deck: label, category, color, words |
| `game.js` | Screens, rounds, scoring |
| `tilt.js` | Turns phone tilt into correct/skip; tuning numbers at the top |
| `audio.js` | Sound effects (generated, no files) |

## Adding a deck

Add one entry to `DECKS` in `decks.js`. Nothing else needs to change. Then run `node apps/chinup/check-decks.mjs` (CI runs it too) to catch typos, duplicate words and unknown categories.

The game started as one file in the `headsup-game` repo. This copy is the one that's deployed and maintained.
