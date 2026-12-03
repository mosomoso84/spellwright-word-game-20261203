// Spellwright's submission program: it collects the finished game and its four rendered scenes into
// /output (MAKEFUN_OUTPUT_DIR when run outside the harness), then hands that tree to the vendored
// buildDossier, which lists game/, orders the sources as index.html loads them and embeds the
// screenshots. The dossier's own determinism is what makes a second run byte-identical.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The gate's caps for this bounty, passed whole so main fails where the scorer would.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const outDir = process.env['MAKEFUN_OUTPUT_DIR'] ?? '/output';
mkdirSync(outDir, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  cpSync(resolve(import.meta.dirname, dir), resolve(outDir, dir), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(resolve(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written: ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`buildDossier refused: ${err.message}${err.limit === null ? '' : ` (cap: ${err.limit})`}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
