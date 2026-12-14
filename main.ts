// Emberwater hand-in: copy the static game and its screenshots into the
// output directory and write the dossier the judge reads, built with the
// kit's own library so the bytes match the scorer's rebuild exactly.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
for (const part of ["game", "screenshots"]) {
  const from = join(here, part);
  if (!existsSync(from)) throw new Error(`entry is missing ${part}/`);
  cpSync(from, join(out, part), { recursive: true });
}

// The scorer's caps: 160 KiB of dossier text, at most 4 screenshots of
// 256 KiB each. Only the text cap shapes the bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
};

writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
console.log("Emberwater: game, screenshots and dossier.json written to", out);
