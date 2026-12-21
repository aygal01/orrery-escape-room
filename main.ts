// The Orrery Room — a complete escape-room game in one richly detailed observatory.
// Node 22 entrypoint: copies game/ and screenshots/ beside this file into /output
// (or MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with the
// vendored make.fun library, exactly as the kit requires.
//
// Play locally:  node serve.ts        then open http://localhost:8080
// Hand in:       mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`The Orrery Room handed in: game/, screenshots/ and dossier.json are in ${out}`);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at its first refusal; surface it plainly so a local
    // run tells the maker exactly which cap or rule the entry broke.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error('Check: 3-4 screenshots (each <=256 KiB, long side <=1280, short side >=480),');
    console.error('game/index.html present, and every game reference pointing inside game/.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
