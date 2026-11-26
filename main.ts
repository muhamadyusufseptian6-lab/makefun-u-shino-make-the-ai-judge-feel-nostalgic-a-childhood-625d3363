// Make the AI Judge Feel Nostalgic: A Childhood Memory
// Writes one single-sentence childhood memory (max 280 chars) to entry.txt.
// Node 22, stdlib-only, deterministic.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "At six every evening, Grandma\u2019s rice cooker clicked, the kitchen filled with the smell of jasmine rice, and I was seven again, barefoot on the cold tiles, stealing the crispy kerak from the pot while she pretended not to notice.";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryPath = join(outputDir, "entry.txt");

// Resolve the repo dir from this script's location, never from process.cwd().
const repoDir = dirname(fileURLToPath(import.meta.url));
void repoDir;

mkdirSync(outputDir, { recursive: true });
writeFileSync(entryPath, ENTRY, "utf8");
