# thanksgiving

Build the Perfect Thanksgiving: pick a plate on a $10 budget, then share it as an image. Served at `https://thanksgiving.almostcertian.com`.

The whole page is one static file, `app/public/index.html`, moved from a claude.ai artifact. `app/server.js` only serves it. Picks stay in each visitor's browser (localStorage).

The only change from the artifact: "Save image" used the claude.ai downloads feature. It now uses the phone's share sheet when available, and a normal file download otherwise.
