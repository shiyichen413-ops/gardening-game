// Verdant Acres — hand-in program for the make.fun gardening-game
// bounty (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a
// desktop browser and play; no network, no build step). This program
// delivers it: it copies game/ and screenshots/ from beside this file
// into the output directory and writes dossier.json there with the
// vendored make.fun library, so the judge receives exactly the bytes
// the library describes.
//
// Run it the way the grader does:   node main.ts
// Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps come from the competition's gate: at most 4 screenshots of
// 256 KiB each, at most 993 files / 48 MiB under game/, no game/ path
// longer than 1000 bytes, and the dossier's own text cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: delivered game/ + screenshots/ + dossier.json (${dossier.length} bytes) to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier refuses an entry the scorer would refuse; say so
  // plainly and fail, so a local run shows the problem before submit.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
