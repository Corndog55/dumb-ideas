# Shared profiles (opt-in)

A small, reusable profile system for apps that need to know who's who. A profile is a display name, an avatar, and a sign-in code. There's no password or email.

- **Per app.** Each app stores its own profiles in its own data file. The cookie is host-only, so a profile on one subdomain is never seen by another.
- **Opt-in.** Apps that don't need profiles ignore this folder.
- **Pinned.** An app copies the current version's `profiles.js` to `apps/<name>/app/profiles.js` without changes. `scripts/check.mjs` fails if a copy doesn't match a version here, so a change to profiles can't break an app that already uses it.

Current version: **v2** (adds avatars). v1 was removed once no app used it; it's in git history.

## Use it in an app

1. Copy `shared/profiles/v2/profiles.js` to `apps/<name>/app/profiles.js`.
2. In `server.js`:

   ```js
   import { createProfiles } from "./profiles.js";
   const profiles = createProfiles({ data, save }); // keeps profiles in data.profiles
   // first thing in the API handler:
   if (await profiles.handle(req, res, url)) return;
   const me = profiles.current(req); // { id, name, avatar } or null
   profiles.avatar(otherId);         // avatar image URL for anyone
   ```

3. Build the sign-up and sign-in screens in the app. The routes are listed at the top of `profiles.js`. `apps/tasting` is a working example.

## How it works

- Creating a profile returns a 10-character code (shown as `XXXXX-XXXXX`) and stores it in an HttpOnly cookie for about a year.
- Only the SHA-256 of each code is stored, so a copied data file can't be used to sign in.
- Avatars are either an emoji on a colored circle (picked from a fixed list) or a photo. The browser crops and shrinks a photo to a small JPEG before upload; the server accepts JPEG only, up to 48 KB, and serves it at `/api/profile/avatar/<id>`.
- Signing in on another device takes the code. After 10 wrong codes, an address waits 15 minutes.

## Changing it

Don't edit a version in place. Add the next version folder next to it, then move apps over one at a time by copying the new file in. Delete an old version once no app uses it.
