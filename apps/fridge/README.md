# fridge

Fridge Worthy: a party drawing and guessing game. Served at `https://fridge.almostcertian.com`.

1. **Join.** One person starts a game and shares the 4-letter code, link, or QR code. Everyone joins on their own phone. People can join late.
2. **Put it on the TV.** Open `#/tv/<CODE>` on anything that casts, or open `#/tv` on the TV itself and type the code.
3. **Draw.** The artist picks one of three words and draws on their phone. The TV and the other phones show each line as it's drawn.
4. **Guess.** Everyone types guesses at the same time, as many as they like. The first right one the server gets wins. The TV shows who guessed what beside the drawing, which stays up the whole time.
5. **Score.** A right answer ends the turn: 50 to 100 points for the guesser (faster is better) and 50 for the artist. The final screen hangs every drawing on the fridge. "Share the results" makes a picture of the scores and up to 6 drawings (`app/public/share.js`) and opens the phone's share menu; tapping a drawing shares just that one.

## Host settings

- **Answers.** "Typed" (the default) works as above; `app/guess.js` allows for small typos, and a near miss shows as "so close" without the text. "Out loud": people hit a button to get in line, and the TV lists them in the order they buzzed. The first in line has 12 seconds to say it, and the artist taps Yes or Nope.
- **Drawings each** (1 to 3), **seconds to pick a word** (10, 20, 30, 60; when time runs out the game picks the first one), **seconds to draw** (60, 90, 120), and which decks of words to use ("Check all" and "Clear all" switch every deck at once).

The blanks on the TV open one letter at half time, and a second one later for longer words. Out loud, up to 3 people already in line when time runs out still get to answer. After a miss, a player waits 3 seconds to buzz again, or 1 second to type again.

The host can skip a turn, end early, or remove someone. If the host is gone for 20 seconds, anyone can take over. An artist who is gone that long loses the turn.

## Words

All in `app/words.js`, grouped in decks (`PACKS`). Run `node apps/fridge/check-words.mjs` after an edit (CI does too). The server remembers which words each player has seen and picks new ones first.

## How it stays live

Each open screen holds one WebSocket (`/ws`). The server pushes the game over it, and passes the artist's strokes straight to the other screens. Buttons use the JSON API. Neither the TV nor a guesser's phone is ever sent the word during a turn. Phones reconnect on their own after sleeping.

## Profiles

Uses the shared opt-in profiles in `shared/profiles/v2` (copied to `app/profiles.js`; don't edit the copy) and the avatar maker (`shared/avatar-link`). Profiles here apply only to this app.

## Data

Everything is in one JSON file, `/data/fridge.json`, in the `fridge_data` Docker volume. Games and their drawings are removed when the app starts, once they are 14 days old.

## Run it alone

```
cd apps/fridge/app
npm install
node server.js   # http://localhost:3000, data in app/data/
```

`SPEED=10 node server.js` runs every clock ten times faster, for testing.
