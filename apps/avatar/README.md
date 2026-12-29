# Almost You (avatar maker)

Builds a cartoon avatar: a person, an animal, or a food, with hair, faces, hats, glasses, clothes, extras, and backdrops. Bold outlines, flat color, no image files; every part is drawn in code.

- **Nothing is stored on the server.** An avatar is a short code (`a` plus one character per choice). The code is the link, the saved copy in the browser, and what other sites receive.
- `GET /a/<code>.svg` draws any avatar. Any site may read it.
- Other sites use it through `shared/avatar-link/`. See that README.

## Files (`app/public/`)

- `parts-people.js`, `parts-wear.js`, `parts-kinds.js`: the drawings. `draw.js` has the SVG helpers and `palettes.js` the colors.
- `avatar.js`: the list of choices, the code format, layering, and the shuffle. The server uses it too.
- `app.js`: the page.

## Adding parts

Add to the **end** of a list, never the middle, and never delete one: codes store positions, so reordering changes everyone's saved avatars. A list holds up to 64 choices. The face sits at x=200, eyes y=208, mouth y=270 on a 400 x 400 canvas. Run `node apps/avatar/check-avatar.mjs` (CI runs it too).

The Lilita One font is under the SIL Open Font License (`lilita-one-LICENSE.txt`).
