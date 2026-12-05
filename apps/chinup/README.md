# chinup

Chin Up, the party guessing game. Served at `https://chinup.almostcertian.com`.

The game is static files in `app/public/`; `app/server.js` only serves them. Scores and settings stay in each player's browser (localStorage).

| File | What's in it |
| --- | --- |
| `index.html` | The screens (markup only) |
| `style.css` | Styles |
| `decks.js` | Every deck: label, category, color, cards |
| `game.js` | Screens, rounds, scoring |
| `tilt.js` | Turns phone tilt into correct/skip; tuning numbers at the top |
| `audio.js` | Sound effects (generated) and card sounds |
| `media/<deck>/` | Pictures and sounds for picture and sound decks |

## Adding a deck

Add one entry to `DECKS` in `decks.js`. Nothing else needs to change. Then run `node apps/chinup/check-decks.mjs` (CI runs it too) to catch typos, duplicate cards, unknown categories and missing media.

### Picture and sound decks

A card can be `{ text: "Canada", image: "ca.svg" }` or `{ text: "Violin", sound: "violin.mp3" }`, with the files in `app/public/media/<deck key>/`. Picture cards show the picture with the answer for the team to describe. Sound cards play out loud and the guesser guesses from the sound; the team can tap Play again.

- Pictures: SVG, PNG, JPG, WebP or GIF. Sounds: MP3 (plays on every phone). Keep each file under 400 KB.
- Only use media you're allowed to publish (public domain, CC0, CC BY, MIT and similar). The site and repo are public.
- Give the deck a `credit: { text, url }` naming the source and license. Credits show on the help screen.

Starter decks: **Flags** (flag-icons, MIT; its license is in `media/flags/LICENSE.txt`) and **Name That Instrument** (short clips built from the FluidR3 GM soundfont, CC BY 3.0).

The game started as one file in the `headsup-game` repo. This copy is the one that's deployed and maintained.
