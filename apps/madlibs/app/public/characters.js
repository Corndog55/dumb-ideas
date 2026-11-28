// Character voices: a normal voice plus a text pass and a sound effect.
// Shared by the browser (labels, text pass) and the server (which also applies the effect).
//
// base:   id of a voice in voices.json
// effect: server-side sound effect (see effects.js)
// pace:   multiplies Piper's length_scale (above 1 is slower)
// intro/outro: lines read before and after the story; {title} is the filled-in title
// words:  whole-word swaps applied to the story text
// browser: pitch and rate for the preview page, which uses the browser's built-in speech

const PIRATE_WORDS = {
  you: "ye", your: "yer", yours: "yers", my: "me", is: "be", are: "be", am: "be",
  hello: "ahoy", hi: "ahoy", yes: "aye", friend: "matey", friends: "mateys",
  stop: "avast", money: "doubloons", treasure: "booty", wow: "shiver me timbers",
};

export const CHARACTERS = [
  {
    id: "pirate",
    label: "Pirate",
    blurb: "Arr, talks like a sea dog",
    base: "en_US-hfc_male-medium",
    effect: "pirate",
    pace: 1.1,
    intro: "Ahoy, mateys! Gather 'round and hear the tale of {title}. Arr!",
    outro: "And that be the end of it. Yo ho ho, and a bottle of gravy!",
    words: PIRATE_WORDS,
    browser: { pitch: 0.6, rate: 0.9 },
  },
  {
    id: "robot",
    label: "Robot",
    blurb: "Beep boop, metallic",
    base: "en_US-joe-medium",
    effect: "robot",
    pace: 1.05,
    intro: "Beep. Boop. Initiating story protocol. File name: {title}.",
    outro: "End of file. Story successfully computed. Beep.",
    words: { i: "this unit", me: "this unit", love: "compute", happy: "operational" },
    browser: { pitch: 0.1, rate: 0.85 },
  },
  {
    id: "chipmunk",
    label: "Chipmunk",
    blurb: "Squeaky and fast",
    base: "en_US-amy-medium",
    effect: "chipmunk",
    pace: 1.4,
    intro: "Hi hi hi! Okay! This one is called {title}!",
    outro: "The end! Can we do another one? Please?",
    words: {},
    browser: { pitch: 2, rate: 1.4 },
  },
  {
    id: "giant",
    label: "Giant",
    blurb: "Deep, slow, and huge",
    base: "en_US-joe-medium",
    effect: "giant",
    pace: 0.8,
    intro: "Fee. Fi. Fo. Fum. Giant read story now. Story called {title}.",
    outro: "Story over. Giant hungry. Giant go eat village. Bye.",
    words: {},
    browser: { pitch: 0, rate: 0.7 },
  },
  {
    id: "ghost",
    label: "Ghost",
    blurb: "Spooky echo from beyond",
    base: "en_GB-jenny_dioco-medium",
    effect: "ghost",
    pace: 1.3,
    intro: "Ooooooo. Listen closely, mortals, to the haunted tale of {title}. Ooooooo.",
    outro: "Ooooooo. Sleep well. If you can.",
    words: {},
    browser: { pitch: 1.4, rate: 0.7 },
  },
  {
    id: "radio",
    label: "Old-Time Radio",
    blurb: "Crackly 1940s announcer",
    base: "en_GB-alan-medium",
    effect: "radio",
    pace: 0.95,
    intro: "Good evening, ladies and gentlemen, and welcome to tonight's broadcast! This evening's thrilling program: {title}!",
    outro: "And that concludes tonight's program. This broadcast was brought to you by soap. Stay tuned!",
    words: {},
    browser: { pitch: 0.9, rate: 1.15 },
  },
];

// Swaps whole words, keeping a leading capital.
function swapWords(text, words) {
  const keys = Object.keys(words);
  if (!keys.length) return text;
  const re = new RegExp(`\\b(${keys.join("|")})\\b`, "gi");
  return text.replace(re, (m) => {
    const out = words[m.toLowerCase()];
    return m[0] === m[0].toUpperCase() && m[0] !== m[0].toLowerCase() ? out[0].toUpperCase() + out.slice(1) : out;
  });
}

// Lines to read aloud: intro, story paragraphs, outro.
export function characterLines(character, title, text) {
  const paras = text.split(/\n\s*\n/);
  if (!character) return [`${title}.`, ...paras];
  return [
    character.intro.replace("{title}", title),
    ...paras.map((p) => swapWords(p, character.words)),
    character.outro,
  ];
}
