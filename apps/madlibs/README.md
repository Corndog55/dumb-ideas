# madlibs

Mad libs that read themselves out loud. Served at `https://madlibs.almostcertian.com`.

- Pick a story by theme and by how many words it asks for (Quick, Medium, Long, Epic).
- Fill in the blanks (or let it fill the empty ones with random words).
- Pick a voice and speed, then play or download the story as a WAV file.

## How it works

- `app/public/stories.js` holds the stories. `{noun}` asks for a new word. `{name:hero}` asks once and reuses the word everywhere `hero` appears. Blank lines split paragraphs.
- `app/server.js` serves the site and turns a filled story into audio with [Piper](https://github.com/rhasspy/piper), a free, open-source text-to-speech engine that runs inside the container. No API keys.
- The server only reads its own stories (filled with up to 40 characters per word), so it can't be used as a general text-to-speech service. It runs at most 2 Piper jobs at once and queues 8 more.

## Voices

`app/voices.json` lists the voices. The Docker build downloads each one (about 63 MB) from the `rhasspy/piper-voices` repo on Hugging Face, so the first build pulls about 450 MB. Later builds reuse the cached layer unless `voices.json` changes. Browse more voices at https://rhasspy.github.io/piper-samples/.

### Characters

`app/public/characters.js` adds character voices on top of the normal ones: Pirate, Robot, Chipmunk, Giant, Ghost, and Old-Time Radio. Each one picks a base voice, adds an intro and outro line, swaps some words (the pirate says "ye" and "aye"), and runs a sound effect from `app/effects.js` (pitch shift, echo, ring modulation, radio filter). The effects are plain JavaScript, so nothing extra is installed.

Voice licenses come from each voice's training data and vary. Each voice's model card is copied into the image at `/opt/voices/<id>.MODEL_CARD`. This site is a free, non-commercial toy; check the cards before using it any other way.

## Run it alone

```
cd apps/madlibs/app
docker build -t madlibs .
docker run --rm -p 3000:3000 madlibs
```

Then open http://localhost:3000.
