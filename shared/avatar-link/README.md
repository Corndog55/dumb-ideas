# Avatar link (opt-in)

Lets an app send someone to the avatar maker (`apps/avatar`, https://avatar.almostcertian.com) and get a picture back. `apps/tasting`, `apps/knowme` and `apps/fridge` use it.

## How it works

1. `makeAvatar(profileId)` sends the browser to `https://avatar.<domain>/?return=<this page>&state=<random>`. It adds `a=<code>` when this browser made one before, so they can keep editing it.
2. The avatar maker's main button becomes "Use this in <site>". It only returns to sites on the same domain. A new site shows up by its address until it is added to `SITES` in `apps/avatar/app/public/app.js`.
3. The browser comes back to the same page with `?avatar=<code>&avatar_state=<random>`.
4. `takeAvatar(profileId)` checks that this browser started the trip, fetches `https://avatar.<domain>/a/<code>.svg`, and returns a JPEG data URL. The app saves it like any uploaded photo.

Each app keeps its own copy of the picture. Profiles stay separate: the avatar maker never learns who someone is, and an avatar only reaches the site they came from.

## Use it in an app

Copy `v1/avatar-link.js` to `apps/<name>/app/public/avatar-link.js` without changes, then:

```js
import { makeAvatar, takeAvatar } from "./avatar-link.js";
button.onclick = () => makeAvatar(me.id);
// on page load, once `me` is known:
const photo = await takeAvatar(me?.id);
if (photo) await api("/api/profile/avatar", { method: "PUT", body: { photo } }); // shared profiles v2
```

Don't edit a version in place. Add the next version folder and move apps over one at a time.
