// Clothes, hats, glasses, extras, backgrounds. APPEND ONLY: saved avatar codes store the position in each list.
import { INK, p, ln, ci, el, rc, NS, g, flip, both, mix, dark, light, star, heart } from "./draw.js";

// ---------- clothes ----------
const BODY = "M52 420 C52 356 104 340 160 326 C172 346 228 346 240 326 C296 340 348 356 348 420Z";
const arms = ln("M112 420 C112 400 110 390 106 380 M288 420 C288 400 290 390 294 380", INK, 5);
const base = (c, fill = c.top) => p(BODY, fill) + arms;
const inBody = (c, s) => `<g clip-path="url(#${c.uid}b)">${s}</g>` + p(BODY, "none") + arms;
const collar = (c, fill) => ln("M158 326 C168 354 232 354 242 326", INK, 17) + ln("M158 326 C168 354 232 354 242 326", fill, 7);
const shirtCollar = (c, fill) => both(p("M160 318 L198 350 L172 378 L146 334Z", fill, 'stroke-width="5"'));
const tie = (fill) => p("M190 350 H210 L206 364 L216 420 H184 L194 364Z", fill, 'stroke-width="5"') + ln("M193 364 H207", INK, 4);
export const BODY_PATH = BODY;
export const TOPS = [
  { n: "T-shirt", d: (c) => base(c) + collar(c, c.topD) },
  { n: "V-neck", d: (c) => base(c) + p("M160 326 L200 380 L240 326 C228 340 172 340 160 326Z", c.skin) + ln("M160 326 L200 380 L240 326", c.topD, 6) + ln("M154 330 L200 392 L246 330", INK, 5) },
  { n: "Hoodie", d: (c) => base(c) + p("M160 312 C120 318 118 362 156 372 C176 378 190 372 200 362 C210 372 224 378 244 372 C282 362 280 318 240 312 C246 336 222 350 200 350 C178 350 154 336 160 312Z", c.topD) + ln("M182 366 V396 M218 366 V392", c.trim, 6) },
  { n: "Button-up", d: (c) => base(c) + shirtCollar(c, c.topL) + ln("M200 352 V420", INK, 5) + ci(210, 372, 4, "#fff", 'stroke-width="3"') + ci(210, 392, 4, "#fff", 'stroke-width="3"') },
  { n: "Shirt and tie", d: (c) => base(c) + shirtCollar(c, c.topL) + tie(c.trim) },
  { n: "Suit", d: (c) => base(c) + p("M160 326 L200 420 L240 326 C228 346 172 346 160 326Z", "#fff") + shirtCollar(c, "#fff") + tie(c.trim) + both(p("M150 330 L128 352 L146 368 L136 378 L188 420 L166 366Z", c.topD, 'stroke-width="5"')) },
  { n: "Tuxedo", d: (c) => base(c, "#2f2b3a") + p("M160 326 L186 420 H214 L240 326 C228 346 172 346 160 326Z", "#fff") + both(p("M150 330 L124 356 L176 420 L188 420 L166 366Z", "#4a4458", 'stroke-width="5"') + p("M200 352 L166 336 C160 350 160 362 166 372Z", c.trim, 'stroke-width="5"')) + rc(192, 344, 16, 18, 5, c.trim, 'stroke-width="5"') + ci(200, 384, 4, INK, NS) },
  { n: "Turtleneck", d: (c) => base(c) + p("M156 300 C176 312 224 312 244 300 L248 340 C232 356 168 356 152 340Z", c.top) + ln("M170 316 V340 M186 320 V346 M200 320 V346 M214 320 V346 M230 316 V340", c.topD, 4) },
  { n: "Striped", d: (c) => inBody(c, p(BODY, c.top, NS) + [348, 376, 404].map((y) => ln(`M40 ${y + 14} C120 ${y - 4} 280 ${y - 4} 360 ${y + 14}`, c.trim, 13)).join("")) + collar(c, c.topD) },
  { n: "Hawaiian", d: (c) => inBody(c, p(BODY, c.top, NS) + [[92, 378], [146, 392], [120, 350], [256, 392], [284, 356], [318, 388]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => g(`rotate(${a} ${x} ${y})`, el(x, y - 8, 5, 8, c.trim, NS))).join("") + ci(x, y, 4, "#fff", NS)).join("")) + p("M168 332 L200 384 L232 332 C222 346 178 346 168 332Z", c.skin) + shirtCollar(c, c.topL) },
  { n: "Overalls", d: (c) => base(c, c.trim) + collar(c, dark(c.trim)) + both(p("M118 338 L144 330 L156 382 H128Z", c.top)) + p("M128 374 H272 V424 H128Z", c.top) + both(ci(142, 378, 7, "#ffc22e", 'stroke-width="4"')) + rc(176, 388, 48, 40, 6, c.topD, 'stroke-width="5"') },
  { n: "Tank top", d: (c) => base(c, c.skin) + p("M126 420 C132 384 130 352 128 336 L156 328 C160 372 240 372 244 328 L272 336 C270 352 268 384 274 420Z", c.top) },
  { n: "Letter jacket", d: (c) => base(c, light(c.trim, 0.2)) + p("M108 420 C112 380 108 354 120 336 L160 326 C172 346 228 346 240 326 L280 336 C292 354 288 380 292 420Z", c.top) + ln("M200 346 V420", INK, 5) + collar(c, c.trim) + star(246, 384, 17, c.trim, 'stroke-width="4"') },
  { n: "Superhero", d: (c) => both(p("M160 320 C120 322 74 348 40 420 H112 C110 380 130 350 164 338Z", c.trim)) + p("M100 420 C104 366 130 340 160 328 C172 346 228 346 240 328 C270 340 296 366 300 420Z", c.top) + p("M200 408 L166 376 L178 358 H222 L234 376Z", "#ffd23f", 'stroke-width="5"') + star(200, 379, 14, c.trim, NS) },
  { n: "Astronaut", d: (c) => base(c, "#eef1f6") + p("M144 316 C160 346 240 346 256 316 L262 338 C240 370 160 370 138 338Z", c.top) + rc(170, 376, 60, 34, 8, "#cfd6e2", 'stroke-width="5"') + ci(186, 392, 6, "#ff4d4d", NS) + ci(202, 392, 6, "#3fd07a", NS) + rc(212, 387, 12, 10, 2, c.top, NS) },
  { n: "Safety vest", d: (c) => base(c, c.top) + collar(c, c.topD) + both(p("M118 338 L156 328 C162 356 176 384 194 420 H92 C104 390 112 364 118 338Z", "#ff8a1f") + ln("M130 336 C140 370 146 394 148 420", "#f4ff8a", 14) + ln("M96 398 H182", "#f4ff8a", 12)) },
  { n: "Fancy dress", d: (c) => base(c, c.skin) + p("M96 420 C104 388 122 372 150 374 C176 376 190 388 200 392 C210 388 224 376 250 374 C278 372 296 388 304 420Z", c.top) + [158, 172, 186, 200, 214, 228, 242].map((x) => ci(x, 352 - Math.abs(x - 200) * 0.32 + (x === 200 ? 1 : 0), 7, "#fffaf0", 'stroke-width="4"')).join("") },
  { n: "Ugly sweater", d: (c) => inBody(c, p(BODY, c.top, NS) + ln("M40 366 l20 -14 20 14 20 -14 20 14 20 -14 20 14 20 -14 20 14 20 -14 20 14 20 -14 20 14 20 -14 20 14 20 -14 20 14 20 -14", c.trim, 7) + [90, 130, 170, 230, 270, 310].map((x) => p(`M${x} 370 l-13 22 h26Z`, "#2fae66", 'stroke-width="3"')).join("") + ln("M40 404 H360", "#fff", 7, 'stroke-dasharray="1 14"')) + collar(c, c.trim) },
  { n: "Royal robe", d: (c) => base(c, c.top) + p("M154 316 C120 330 96 350 98 372 C130 388 166 392 200 420 C234 392 270 388 302 372 C304 350 280 330 246 316 C236 348 164 348 154 316Z", "#fffaf0") + [[124, 362], [150, 350], [166, 378], [250, 350], [276, 362], [234, 378], [200, 394]].map(([x, y]) => p(`M${x} ${y - 6} l5 12 h-10Z`, INK, NS)).join("") + ci(200, 366, 12, c.trim, 'stroke-width="5"') },
  { n: "Bare", d: (c) => base(c, c.skin) + both(ln("M128 366 C150 356 172 358 188 366", c.line, 5)) },
];

// ---------- hats ----------
// cut: hide hair above this line. on: "head" hats sit on the head; hats without cut sit on top of the hair.
const band = (c, y = 140, col = c.trim) => ln(`M102 ${y} C140 ${y - 14} 260 ${y - 14} 298 ${y}`, INK, 23) + ln(`M102 ${y} C140 ${y - 14} 260 ${y - 14} 298 ${y}`, col, 12);
const dome = "M102 146 C100 84 144 54 200 54 C256 54 300 84 298 146 C260 128 140 128 102 146Z";
export const HATS = [
  { n: "None", d: () => "" },
  { n: "Cap", cut: 142, d: (c) => p(dome, c.hat) + ln("M200 56 V128 M152 68 C142 88 138 108 138 130 M248 68 C258 88 262 108 262 130", c.hatD, 4) + p("M100 144 C140 122 260 122 300 144 C318 160 312 168 292 164 C240 146 160 146 108 164 C88 168 82 160 100 144Z", c.hatD) + ci(200, 54, 7, c.hatD, 'stroke-width="5"') + star(200, 98, 18, "#fff", 'stroke-width="4"') },
  { n: "Backwards cap", cut: 142, d: (c) => p(dome, c.hat) + ln("M152 68 C142 88 138 108 138 130 M248 68 C258 88 262 108 262 130", c.hatD, 4) + p("M164 132 C166 98 234 98 236 132Z", mix(c.hair, c.face, 0.4)) + ln("M102 146 C140 128 260 128 298 146", INK, 17) + ln("M102 146 C140 128 260 128 298 146", c.hatD, 7) },
  { n: "Beanie", cut: 142, d: (c) => p(dome, c.hat) + ln("M136 78 C126 96 124 112 124 126 M168 62 C160 84 158 104 158 120 M232 62 C240 84 242 104 242 120 M264 78 C274 96 276 112 276 126", c.hatD, 5) + p("M98 122 C140 102 260 102 302 122 L304 158 C260 138 140 138 96 158Z", c.hatL) + ln("M126 118 V142 M154 111 V136 M182 109 V133 M218 109 V133 M246 111 V136 M274 118 V142", c.hatD, 4) },
  { n: "Pom-pom hat", cut: 142, d: (c) => p(dome, c.hat) + ln("M112 100 l18 -12 18 12 18 -12 18 12 16 -12 16 12 18 -12 18 12 18 -12 18 12", c.trim, 7) + ci(200, 44, 26, c.trim) + ln("M186 40 l6 6 M200 30 v8 M212 42 l-6 6 M200 54 v-6", light(c.trim, 0.5), 4) + p("M98 122 C140 102 260 102 302 122 L304 158 C260 138 140 138 96 158Z", c.trim) },
  { n: "Cowboy", cut: 138, d: (c) => p("M120 150 C116 78 132 44 160 42 C176 40 188 56 200 56 C212 56 224 40 240 42 C268 44 284 78 280 150Z", c.hat) + band(c, 132) + p("M40 118 C44 96 62 100 74 112 C110 140 160 146 200 146 C240 146 290 140 326 112 C338 100 356 96 360 118 C352 152 280 166 200 166 C120 166 48 152 40 118Z", c.hat) },
  { n: "Top hat", cut: 138, d: (c) => p("M128 134 L118 22 C160 10 240 10 282 22 L272 134Z", c.hat) + ln("M142 40 L148 96", c.hatL, 7) + p("M125 100 C160 112 240 112 275 100 L272 132 H128Z", c.trim) + p("M76 136 C120 116 280 116 324 136 C330 150 300 160 200 160 C100 160 70 150 76 136Z", c.hat) },
  { n: "Party hat", d: (c) => g("translate(0 18)", p("M200 8 L148 112 C176 124 224 124 252 112Z", c.hat) + ln("M184 42 L226 60 M170 70 L240 96 M156 100 L190 118", c.trim, 8) + p("M200 8 L148 112 C176 124 224 124 252 112Z", "none") + star(200, 14, 22, c.trim, 'stroke-width="5"', 0.4, 7)) },
  { n: "Chef", cut: 138, d: () => p("M124 118 C80 112 78 50 126 50 C140 12 196 10 210 34 C240 10 288 28 284 60 C326 66 316 118 276 118Z", "#fff") + ln("M150 84 V108 M200 76 V108 M250 84 V108", "#c9cede", 5) + p("M116 110 C150 100 250 100 284 110 L290 152 C250 134 150 134 110 152Z", "#fff") },
  { n: "Crown", d: (c) => p("M124 124 L108 48 L152 82 L200 28 L248 82 L292 48 L276 124 C240 110 160 110 124 124Z", "#ffc93c") + [[108, 46], [200, 26], [292, 46]].map(([x, y]) => ci(x, y, 10, c.hat, 'stroke-width="5"')).join("") + ci(200, 92, 11, c.hat, 'stroke-width="5"') + both(ci(152, 98, 8, c.trim, 'stroke-width="5"')) },
  { n: "Tiara", d: (c) => p("M128 122 C132 100 150 104 158 84 C166 96 178 92 184 72 L200 40 L216 72 C222 92 234 96 242 84 C250 104 268 100 272 122 C240 104 160 104 128 122Z", "#dfe6f5") + p("M200 62 l12 18 -12 18 -12 -18Z", c.hat, 'stroke-width="4"') + both(ci(158, 100, 7, c.hat, 'stroke-width="4"')) },
  { n: "Pirate", cut: 138, d: (c) => p("M76 142 C44 122 70 92 110 90 C128 34 272 34 290 90 C330 92 356 122 324 142 C296 160 104 160 76 142Z", c.hat) + ln("M86 134 C120 146 280 146 314 134", "#ffc93c", 6) + el(200, 88, 22, 19, "#fff", 'stroke-width="5"') + rc(188, 100, 24, 14, 4, "#fff", 'stroke-width="5"') + ci(192, 88, 5.5, INK, NS) + ci(208, 88, 5.5, INK, NS) },
  { n: "Wizard", cut: 138, d: (c) => p("M128 134 C150 84 156 50 176 26 C194 4 236 0 254 20 C232 22 226 36 232 54 C244 86 258 110 272 134Z", c.hat) + star(182, 92, 15, "#ffd84d", 'stroke-width="4"') + star(222, 112, 10, "#ffd84d", 'stroke-width="4"') + star(202, 46, 9, "#ffd84d", 'stroke-width="4"') + p("M66 138 C116 116 284 116 334 138 C340 154 290 162 200 162 C110 162 60 154 66 138Z", c.hat) },
  { n: "Viking", cut: 140, d: (c) => both(p("M116 106 C78 112 52 80 60 30 C76 62 100 70 126 74Z", "#fff3d6")) + p(dome, "#aeb7c6") + ln("M134 90 C146 74 160 68 172 66", "#dfe6f0", 7) + rc(188, 52, 24, 84, 6, c.hat) + band(c, 140, c.hat) + both(ci(150, 131, 4, INK, NS)) },
  { n: "Propeller", cut: 140, d: (c) => p(dome, c.hat) + p("M200 54 C172 54 150 90 148 132 C182 126 218 126 252 132 C250 90 228 54 200 54Z", c.trim) + ln("M200 54 V32", INK, 8) + both(p("M200 32 C180 8 132 14 134 28 C136 44 180 44 200 32Z", "#ffd23f")) + ci(200, 32, 7, "#ff5a4e", 'stroke-width="5"') + ln("M102 146 C140 128 260 128 298 146", INK, 15) + ln("M102 146 C140 128 260 128 298 146", c.hatL, 6) },
  { n: "Hard hat", cut: 138, d: (c) => p("M104 136 C104 76 150 50 200 50 C250 50 296 76 296 136Z", c.hat) + p("M178 48 C176 42 224 42 222 48 L228 132 H172Z", c.hatL) + p("M84 136 C120 120 280 120 316 136 C324 152 300 156 286 154 C240 142 160 142 114 154 C100 156 76 152 84 136Z", c.hatD) },
  { n: "Santa", cut: 140, d: () => p("M104 138 C108 70 170 30 230 44 C290 56 326 100 328 150 C304 130 288 118 284 134Z", "#ee3b3b") + ci(328, 158, 20, "#fff") + ln("M106 138 C150 118 250 118 294 138", INK, 39) + ln("M106 138 C150 118 250 118 294 138", "#fff", 28) },
  { n: "Sombrero", cut: 138, d: (c) => p("M138 130 C142 60 166 26 200 26 C234 26 258 60 262 130Z", c.hat) + ln("M146 92 l14 -12 14 12 13 -12 13 12 13 -12 14 12 13 -12 14 12", c.trim, 7) + p("M16 116 C24 92 48 108 60 118 C110 134 290 134 340 118 C352 108 376 92 384 116 C376 156 290 168 200 168 C110 168 24 156 16 116Z", c.hat) + ln("M38 132 C100 156 300 156 362 132", c.trim, 7, 'stroke-dasharray="2 15"') },
  { n: "Beret", cut: 134, d: (c) => p("M100 140 C60 120 84 66 160 54 C236 42 316 62 312 104 C310 128 290 136 284 138 C240 122 150 124 100 140Z", c.hat) + ln("M206 50 C206 40 212 34 218 34", INK, 9) + ln("M128 94 C146 78 170 72 190 70", c.hatL, 7) },
  { n: "Bucket hat", cut: 140, d: (c) => p("M126 122 L138 58 C170 46 230 46 262 58 L274 122Z", c.hat) + p("M126 112 C160 100 240 100 274 112 L312 158 C262 134 138 134 88 158Z", c.hatD) + ln("M116 138 C160 120 240 120 284 138", c.hatL, 4, 'stroke-dasharray="8 9"') },
  { n: "Headband", d: (c) => band(c, 146, c.hat) + ln("M110 142 C150 130 250 130 290 142", c.trim, 4) },
  { n: "Bow", d: (c) => g("rotate(16 262 92)", p("M262 92 C240 60 204 64 208 92 C204 120 240 124 262 92 C284 60 320 64 316 92 C320 120 284 124 262 92Z", c.hat) + rc(250, 78, 24, 28, 9, c.hatD)) },
  { n: "Flower crown", d: (c) => ln("M110 130 C150 96 250 96 290 130", "#3f9a4e", 9) + [[116, 128, c.hat], [150, 108, c.trim], [200, 98, c.hat], [250, 108, c.trim], [284, 128, c.hat]].map(([x, y, f]) => [0, 72, 144, 216, 288].map((a) => g(`rotate(${a} ${x} ${y})`, el(x, y - 13, 9, 12, f, 'stroke-width="4"'))).join("") + ci(x, y, 8, "#ffd84d", 'stroke-width="4"')).join("") },
  { n: "Headphones", d: (c) => ln("M104 206 C84 32 316 32 296 206", INK, 24) + ln("M104 206 C84 32 316 32 296 206", c.hat, 12) + both(rc(78, 178, 36, 62, 15, c.trim)) },
  { n: "Halo", d: () => el(200, 46, 66, 17, "none", `stroke-width="21"`) + el(200, 46, 66, 17, "none", 'stroke="#ffe066" stroke-width="10"') },
  { n: "Devil horns", d: (c) => both(p("M126 116 C98 98 92 60 112 34 C116 66 138 76 162 88 C152 98 138 108 126 116Z", "#ee3b3b")) },
  { n: "Unicorn horn", d: (c) => p("M176 104 L200 2 L224 104 C212 112 188 112 176 104Z", "#ffe9a8") + ln("M181 86 L216 72 M187 60 L211 50 M192 36 L206 30", c.hat, 7) + p("M176 104 L200 2 L224 104 C212 112 188 112 176 104Z", "none") },
  { n: "Cat ears", d: (c) => both(p("M112 128 L108 46 L172 88 C148 96 126 110 112 128Z", c.hat) + p("M124 104 L122 70 L150 88 C140 92 132 98 124 104Z", "#ff9cb4", NS)) + ln("M112 128 C150 80 250 80 288 128", INK, 8) },
  { n: "Alien antennae", d: (c) => both(ln("M168 94 C160 66 146 50 130 42", INK, 8) + ci(128, 38, 16, c.hat) + ci(123, 33, 4, "#fff", NS)) },
  { n: "Traffic cone", cut: 128, d: () => p("M150 116 L184 6 H216 L250 116Z", "#ff7a1f") + p("M174 38 H226 L234 64 H166Z M160 84 H240 L247 106 H153Z", "#fff", NS) + p("M150 116 L184 6 H216 L250 116Z", "none") + rc(108, 114, 184, 24, 9, "#ff7a1f") },
  { n: "Rubber duck", d: () => p("M146 92 C140 66 160 62 172 74 C188 82 200 76 206 72 C190 56 200 20 230 22 C258 24 264 56 246 70 C266 96 248 116 204 116 C168 116 150 108 146 92Z", "#ffd93b") + p("M250 40 C268 36 278 44 272 52 C264 58 254 56 248 52Z", "#ff8a2b", 'stroke-width="5"') + ci(234, 40, 4.5, INK, NS) + ln("M180 92 C192 102 212 100 218 88", INK, 5) },
  { n: "Toast", d: () => g("rotate(-8 200 70)", p("M150 110 V64 C132 56 138 24 168 24 H232 C262 24 268 56 250 64 V110 C250 116 150 116 150 110Z", "#d98f45") + p("M162 102 V58 C148 54 152 36 170 36 H230 C248 36 252 54 238 58 V102Z", "#ffe2a8", NS) + rc(186, 58, 28, 22, 5, "#ffe95c", 'stroke-width="4"')) },
  { n: "Fried egg", d: () => p("M108 112 C96 82 130 80 142 66 C160 44 190 66 212 54 C246 36 268 62 278 76 C304 86 306 112 288 118 C270 134 246 116 226 122 C196 134 176 116 156 124 C134 134 116 128 108 112Z", "#fff") + ci(204, 82, 25, "#ffc22e", 'stroke-width="5"') + ci(196, 74, 6, "#fff", NS) },
  { n: "Jester", cut: 140, d: (c) => p("M102 146 C84 110 58 96 34 104 C44 58 104 48 146 72 C160 40 176 24 200 10 C224 24 240 40 254 72 C296 48 356 58 366 104 C342 96 316 110 298 146 C260 128 140 128 102 146Z", c.hat) + p("M200 10 C224 24 240 40 254 72 C296 48 356 58 366 104 C342 96 316 110 298 146 C270 134 232 130 200 131Z", c.trim) + [[34, 108], [200, 10], [366, 108]].map(([x, y]) => ci(x, y, 12, "#ffc93c", 'stroke-width="5"')).join("") },
];

// ---------- glasses ----------
const bridge = ln("M190 204 C196 198 204 198 210 204", INK, 6);
const temples = both(ln("M134 202 L112 196", INK, 7));
const frame = (shape, c, lens = "#ffffff", o = 0.28) => both(`<g fill="${lens}" fill-opacity="${o}">${shape(INK, 12)}</g><g fill="none">${shape(c.glass, 5)}</g>`);
const shapeP = (d) => (s, w) => `<path d="${d}" stroke="${s}" stroke-width="${w}"/>`;
const shapeE = (x, y, rx, ry) => (s, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${s}" stroke-width="${w}"/>`;
const shade2 = (d, c) => temples + bridge + both(p(d, c.glass)) + both(ln("M146 200 L156 190", "#fff", 5, 'opacity=".7"'));
export const GLASSES = [
  { n: "None", d: () => "" },
  { n: "Round", d: (c) => temples + bridge + frame(shapeE(162, 208, 31, 31), c) },
  { n: "Square", d: (c) => temples + bridge + frame(shapeP("M136 184 H184 C190 184 192 188 191 194 L187 226 C186 232 182 234 178 234 H144 C138 234 135 232 134 226 L130 194 C129 188 132 184 136 184Z"), c) },
  { n: "Cat-eye", d: (c) => bridge + frame(shapeP("M116 176 C140 186 172 180 190 192 C194 218 182 236 160 236 C136 236 130 212 116 176Z"), c) },
  { n: "Half-moon", d: (c) => ln("M190 222 C196 216 204 216 210 222", INK, 6) + both(ln("M134 218 L112 200", INK, 6)) + frame(shapeP("M132 218 H192 C192 240 180 250 162 250 C144 250 132 240 132 218Z"), c) },
  { n: "Sunglasses", d: (c) => shade2("M128 186 C148 180 176 182 192 190 C196 220 184 238 162 238 C138 238 126 218 128 186Z", c) },
  { n: "Aviators", d: (c) => ln("M150 184 H250", INK, 7) + shade2("M130 188 C146 182 178 182 194 190 C196 212 188 244 166 244 C140 244 126 214 130 188Z", c) },
  { n: "Hearts", d: (c) => temples + bridge + both(heart(161, 208, 31, c.glass) + ln("M144 200 L150 192", "#fff", 5, 'opacity=".8"')) },
  { n: "Stars", d: (c) => temples + both(star(161, 210, 40, c.glass, "", 0.55) + ln("M146 206 L154 198", "#fff", 5, 'opacity=".8"')) },
  { n: "Monocle", d: (c) => flip(frame(shapeE(162, 208, 32, 32), c).split("<g transform")[0]) + ln("M268 220 C290 262 276 310 284 356", INK, 7) + ln("M268 220 C290 262 276 310 284 356", c.glass, 3) },
  { n: "3D", d: () => rc(116, 180, 168, 58, 9, "#fff") + rc(128, 190, 62, 38, 5, "#ff4a55", 'stroke-width="5"') + rc(210, 190, 62, 38, 5, "#3db8ff", 'stroke-width="5"') },
  { n: "Ski goggles", d: (c) => ln("M104 202 H296", INK, 30) + ln("M104 202 H296", c.trim, 18) + p("M124 188 C130 168 270 168 276 188 C284 222 270 244 240 244 C218 244 212 230 200 230 C188 230 182 244 160 244 C130 244 116 222 124 188Z", c.glass) + ln("M144 206 L168 184 M160 214 L186 190", "#fff", 7, 'opacity=".55"') },
  { n: "Eye patch", d: (c) => ln("M112 158 L290 214", INK, 8) + p("M206 186 C222 178 256 180 266 194 C268 222 254 240 236 240 C216 238 204 212 206 186Z", c.glass) },
  { n: "Pixel shades", d: () => p("M108 188 H292 V200 H284 V212 H276 V224 H268 V236 H224 V224 H216 V212 H208 V200 H192 V212 H184 V224 H176 V236 H132 V224 H124 V212 H116 V200 H108Z", INK, NS) + p("M136 200 h12 v12 h12 v12 h-12 v-12 h-12Z M228 200 h12 v12 h12 v12 h-12 v-12 h-12Z", "#fff", NS) },
  { n: "Hero mask", d: (c) => `<path fill-rule="evenodd" fill="${c.glass}" d="M106 178 C140 170 176 180 200 192 C224 180 260 170 294 178 C300 214 278 248 244 246 C222 244 212 230 200 230 C188 230 178 244 156 246 C122 248 100 214 106 178Z M136 206 C146 190 178 190 188 212 C178 232 146 232 136 206Z M264 206 C254 190 222 190 212 212 C222 232 254 232 264 206Z"/>` },
  { n: "VR headset", d: (c) => ln("M104 200 H296", INK, 26) + ln("M104 200 H296", c.trim, 14) + rc(122, 166, 156, 82, 24, "#eef1f6") + rc(136, 178, 128, 56, 16, INK, NS) + ln("M156 216 L180 190 M178 220 L190 206", c.glass, 7) },
  { n: "Groucho", d: (c) => temples + bridge + frame(shapeE(162, 208, 31, 31), c) + p("M188 214 C170 240 176 258 200 258 C224 258 230 240 212 214Z", "#ffb48f", 'stroke-width="5"') + p("M200 254 C180 248 158 256 148 274 C166 282 188 278 200 268 C212 278 234 282 252 274 C242 256 220 248 200 254Z", INK, NS) + both(ln("M134 166 C148 156 170 156 186 168", INK, 15)) },
];

// ---------- extras ----------
export const EXTRAS = [
  { n: "None", d: () => "" },
  { n: "Parrot", d: (c) => p("M318 380 C300 372 292 344 300 316 C296 284 312 262 334 264 C358 266 362 296 354 320 C354 350 346 384 330 400Z", c.trim) + p("M330 318 C312 326 312 352 328 374 C344 358 348 334 344 318Z", "#3a9bf0", 'stroke-width="5"') + p("M304 284 C288 284 286 302 296 312 C304 306 312 298 314 290Z", "#ffc93c", 'stroke-width="5"') + ci(322, 286, 9, "#fff", 'stroke-width="4"') + ci(321, 287, 3.5, INK, NS) },
  { n: "Kitten", d: () => p("M286 374 C276 340 282 312 288 292 L304 304 H330 L346 292 C354 316 358 346 346 380Z", "#5b5f70") + both("") + el(306, 326, 5, 7, "#ffe066", NS) + el(330, 326, 5, 7, "#ffe066", NS) + ln("M313 338 h10 l-5 5Z M318 343 v5", "#ff9cb4", 4) + ln("M292 334 l-14 -3 M292 342 l-13 4 M344 334 l14 -3 M344 342 l13 4", INK, 3) },
  { n: "Coffee", d: (c) => rc(286, 316, 56, 66, 9, c.trim) + ln("M342 330 C366 328 366 362 342 360", INK, 15) + ln("M342 330 C366 328 366 362 342 360", c.trim, 5) + ln("M302 304 C296 292 308 288 302 274 M324 304 C318 292 330 288 324 274", "#fff", 6) },
  { n: "Balloon", d: (c) => ln("M326 196 C336 250 312 300 326 372", INK, 4) + p("M326 196 C290 178 284 96 326 94 C368 96 362 178 326 196Z", c.trim) + p("M326 194 l-9 13 h18Z", c.trim, 'stroke-width="5"') + ln("M308 126 C310 116 316 112 320 110", "#fff", 6) },
  { n: "Butterfly", d: (c) => g("rotate(18 304 116)", both("") + p("M304 116 C292 84 262 86 266 108 C268 122 290 124 304 116 C318 124 340 122 342 108 C346 86 316 84 304 116Z", c.trim, 'stroke-width="5"') + p("M304 118 C288 122 278 134 288 144 C298 148 304 134 304 118 C304 134 310 148 320 144 C330 134 320 122 304 118Z", light(c.trim, 0.45), 'stroke-width="5"') + ln("M304 102 V138", INK, 7) + ln("M304 100 l-7 -10 M304 100 l7 -10", INK, 3)) },
  { n: "Bee", d: () => el(316, 128, 14, 19, "#d8f1ff", 'stroke-width="4" transform="rotate(18 316 128)"') + el(336, 132, 12, 17, "#d8f1ff", 'stroke-width="4" transform="rotate(38 336 132)"') + el(322, 156, 27, 18, "#ffd23f", 'stroke-width="5"') + ln("M318 141 V171 M331 142 V170", INK, 7) + ci(306, 152, 3, INK, NS) + ln("M288 178 C272 190 262 178 270 170", INK, 3, 'stroke-dasharray="2 8"') },
  { n: "Lollipop", d: (c) => ln("M312 292 L284 392", INK, 14) + ln("M312 292 L284 392", "#fff", 5) + ci(318, 262, 37, c.trim) + ln("M318 262 c5 -7 14 0 8 9 c-9 12 -28 2 -24 -13 c5 -20 38 -16 38 6 c0 18 -16 28 -32 24", "#fff", 7) },
  { n: "Rose", d: () => ln("M222 284 L292 306", INK, 11) + ln("M222 284 L292 306", "#3f9a4e", 5) + p("M250 292 C252 278 264 274 270 280 C268 290 260 296 250 292Z", "#3f9a4e", 'stroke-width="4"') + ci(304, 306, 21, "#f0364f", 'stroke-width="5"') + ln("M304 306 c4 -6 11 0 7 6 c-6 8 -20 2 -17 -9 c4 -13 26 -10 26 4", "#8f1431", 4) },
  { n: "Bubble pipe", d: (c) => ln("M222 284 C250 296 268 310 280 318", INK, 13) + ln("M222 284 C250 296 268 310 280 318", "#a5633a", 5) + p("M272 288 H316 V314 C316 338 274 338 272 314Z", "#a5633a", 'stroke-width="5"') + [[296, 262, 15], [322, 232, 11], [304, 204, 8]].map(([x, y, r]) => ci(x, y, r, "#e6f7ff", 'stroke-width="4"') + ci(x - r * 0.35, y - r * 0.35, r * 0.22, "#fff", NS)).join("") },
  { n: "Hearts", d: () => heart(318, 130, 24, "#ff4d6d", 'stroke-width="5"') + heart(344, 178, 15, "#ff8aa0", 'stroke-width="5"') + heart(82, 116, 18, "#ff8aa0", 'stroke-width="5"') },
  { n: "Sparkles", d: () => star(322, 124, 28, "#fff", 'stroke-width="5"', 0.32, 4) + star(350, 176, 15, "#fff", 'stroke-width="4"', 0.32, 4) + star(76, 126, 20, "#fff", 'stroke-width="5"', 0.32, 4) },
  { n: "Rain cloud", d: () => p("M108 62 C82 62 80 28 108 28 C114 2 158 0 168 18 C190 -2 232 4 236 24 C262 14 292 32 278 58 C274 68 262 68 254 68 H122 C116 68 112 66 108 62Z", "#c4cbd8") + ln("M120 86 l-6 16 M286 84 l-6 16 M96 116 l-6 16 M312 116 l-6 16 M74 156 l-6 16 M334 156 l-6 16", "#3a9bf0", 7) },
  { n: "Ghost buddy", d: () => p("M292 246 C292 200 352 200 352 246 V296 L342 286 L332 298 L322 286 L312 298 L302 286 L292 296Z", "#fff") + el(312, 240, 5, 7, INK, NS) + el(332, 240, 5, 7, INK, NS) + el(322, 256, 5, 6, INK, NS) },
  { n: "Goldfish", d: () => p("M276 300 H344 C366 330 354 372 322 376 H298 C266 372 254 330 276 300Z", "#d8f1ff") + p("M264 326 C290 318 330 334 356 326 C358 352 342 374 322 376 H298 C278 374 262 352 264 326Z", "#7fd0ff", NS) + p("M318 348 C308 336 292 338 286 348 C292 358 308 360 318 348 L332 338 V358Z", "#ff8a2b", 'stroke-width="4"') + ci(296, 346, 2.5, INK, NS) + p("M276 300 H344 C366 330 354 372 322 376 H298 C266 372 254 330 276 300Z", "none") + ln("M270 300 H350", INK, 9) },
  { n: "Trophy", d: () => ln("M286 306 C264 304 268 338 294 340 M342 306 C364 304 360 338 334 340", INK, 7) + p("M284 294 H344 C346 334 334 350 314 352 C294 350 282 334 284 294Z", "#ffc93c") + rc(306, 350, 16, 18, 2, "#ffc93c", 'stroke-width="5"') + rc(288, 366, 52, 18, 5, "#8c5a3a", 'stroke-width="5"') + star(314, 320, 14, "#fff", NS) },
];

// ---------- backgrounds ----------
const FULL = (f) => `<rect x="-10" y="-10" width="420" height="420" fill="${f}" ${NS}/>`;
const grid = (f) => {
  let s = "";
  for (let r = 0; r < 7; r++) for (let q = 0; q < 7; q++) s += f(q * 66 + (r % 2 ? 33 : 0), r * 66 + 4, r, q);
  return s;
};
export const PATTERNS = [
  { n: "Plain", d: (c) => FULL(c.bg) },
  { n: "Sunburst", d: (c) => FULL(c.bg) + Array.from({ length: 12 }, (_, i) => p("M200 200 L162 -100 H238Z", c.bg2, `${NS} transform="rotate(${i * 30} 200 200)"`)).join("") },
  { n: "Spotlight", d: (c) => FULL(c.bg) + ci(200, 200, 150, c.bg2, NS) },
  { n: "Dots", d: (c) => FULL(c.bg) + grid((x, y) => ci(x, y, 11, c.bg2, NS)) },
  { n: "Stripes", d: (c) => FULL(c.bg) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => p(`M${-340 + i * 100} 420 L${80 + i * 100} -20 h50 L${-290 + i * 100} 420Z`, c.bg2, NS)).join("") },
  { n: "Stars", d: (c) => FULL(c.bg) + grid((x, y, r, q) => star(x, y, 17, c.bg2, `${NS} transform="rotate(${(r * 31 + q * 17) % 60} ${x} ${y})"`)) },
  { n: "Hearts", d: (c) => FULL(c.bg) + grid((x, y) => heart(x, y, 14, c.bg2, NS)) },
  { n: "Checkers", d: (c) => FULL(c.bg) + Array.from({ length: 32 }, (_, i) => `<rect x="${((i % 4) * 2 + (Math.floor(i / 4) % 2)) * 50}" y="${Math.floor(i / 4) * 50}" width="50" height="50" fill="${c.bg2}" ${NS}/>`).join("") },
  { n: "Waves", d: (c) => FULL(c.bg) + [20, 80, 140, 200, 260, 320, 380].map((y) => ln(`M-20 ${y} q35 -34 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0`, c.bg2, 15)).join("") },
  { n: "Confetti", d: (c) => FULL(c.bg) + grid((x, y, r, q) => `<rect x="${x - 5}" y="${y - 11}" width="10" height="22" rx="3" fill="${["#ff5a4e", "#fff", "#45a7f5", "#ffc93c", "#2fae66"][(r * 3 + q) % 5]}" ${NS} transform="rotate(${(r * 47 + q * 71) % 180} ${x} ${y})"/>`) },
  { n: "Hills", d: (c) => FULL(c.bg) + ci(300, 100, 40, "#fff6cf", NS) + p("M-10 300 C60 220 130 230 190 290 C250 220 340 210 420 290 V420 H-10Z", c.bg2, NS) + p("M-10 350 C90 290 180 320 230 350 C300 310 360 320 420 340 V420 H-10Z", dark(c.bg2, 0.14), NS) },
  { n: "Night sky", d: (c) => FULL(mix(c.bg, "#141032", 0.72)) + ci(318, 92, 34, "#fff3c4", NS) + ci(304, 84, 30, mix(c.bg, "#141032", 0.72), NS) + [[60, 90], [110, 40], [48, 200], [90, 290], [340, 190], [352, 280], [200, 30], [250, 50]].map(([x, y], i) => star(x, y, 9 + (i % 3) * 3, "#fff", NS, 0.3, 4)).join("") },
  { n: "Bricks", d: (c) => FULL(c.bg) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((r) => ln(`M-10 ${r * 42} H410` + [0, 1, 2, 3, 4, 5].map((q) => ` M${q * 84 + (r % 2 ? 42 : 0)} ${r * 42} v42`).join(""), c.bg2, 6)).join("") },
  { n: "Boom", d: (c) => FULL(c.bg) + star(200, 200, 235, c.bg2, NS, 0.72, 14) + star(200, 200, 178, light(c.bg2, 0.4), NS, 0.74, 14) },
];
