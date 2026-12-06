# Feed the Big Egg

https://eggs.almostcertian.com

Drag little eggs from the tray into the Big Egg's mouth while it's open. A robot voice reads out the
Egg's official count, which is not the number you fed him: sometimes an egg counts 0, sometimes 40,
sometimes he takes some away. Your score is whatever the Egg says. Surprises at 12 and 35. Finish a round at 20 or more and he drops his briefs (scribbled tuft), turns around, moons you, and a dialog box hands you a nude egg (cartoon only).

- Solo: 45 second rounds, best score and prize eggs saved in the browser (localStorage).
- Party mode: add players, pass one phone around, one round each, ranked by the Egg's count.

Static files in `app/public` (index.html, style.css, game.js), served by the template's tiny Node server.
No data is stored on the server.
- A fake "buy more eggs?" popup pauses each round once or twice at random. Nothing is sold or collected; every button just resumes.
- Share button at the end of a round and on party results: phone share sheet when available, else X, Facebook, Text and Copy. og-timesup.png (a sample time's-up screen) is the link preview image.
