# balldrop

Full-screen New Year's Eve ball drop. Counts down to midnight on January 1, drops the ball over the last minute, then fireworks.

- Static page, no data stored. Everything is in `app/public/index.html`.
- The clock is the viewer's device, corrected by Cloudflare's `/cdn-cgi/trace` time when the device is off by a second or more.
- `?tz=America/New_York` counts to midnight somewhere else. The time zone menu sets the same thing.
- `?practice=20` starts a practice drop that many seconds long.
- All day January 1 it shows the new year and fireworks. On January 2 it starts counting to the next one.
