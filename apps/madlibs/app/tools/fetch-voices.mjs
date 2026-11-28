// Build-time step: downloads each Piper voice in voices.json into the target folder.
// Usage: node tools/fetch-voices.mjs <voices.json> <out dir>
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const [catalogPath, outDir] = process.argv.slice(2);
const base = process.env.VOICE_BASE_URL || "https://huggingface.co/rhasspy/piper-voices/resolve/main";
const voices = JSON.parse(await readFile(catalogPath, "utf8"));
await mkdir(outDir, { recursive: true });

for (const v of voices) {
  for (const file of [`${v.id}.onnx`, `${v.id}.onnx.json`, "MODEL_CARD"]) {
    const url = `${base}/${v.path}/${file}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    const name = file === "MODEL_CARD" ? `${v.id}.MODEL_CARD` : file;
    await writeFile(join(outDir, name), Buffer.from(await res.arrayBuffer()));
    console.log("fetched", name);
  }
}
