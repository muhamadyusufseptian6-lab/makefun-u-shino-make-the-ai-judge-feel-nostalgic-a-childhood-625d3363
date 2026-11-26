// TDD-lite checks for the nostalgic-childhood entry (kit: program/v1, Node 22).
// Run: node test.mjs  (expects main.ts to exist and to write entry.txt)
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const entryDir = fileURLToPath(new URL(".", import.meta.url));
const mainTs = join(entryDir, "main.ts");
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

function runOnce(outDir) {
  const r = spawnSync("node", [mainTs], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
  return r;
}

// 1. main.ts exists and uses only the Node standard library.
const src = readFileSync(mainTs, "utf8");
check("main.ts exists", true);
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
check(
  "stdlib-only imports",
  imports.every((m) => m.startsWith("node:")),
  imports.join(", ") || "(none)",
);

// 2. Program runs and writes /output/entry.txt (here: temp dir).
const out1 = mkdtempSync(join(tmpdir(), "nostalgia-1-"));
const out2 = mkdtempSync(join(tmpdir(), "nostalgia-2-"));
const r1 = runOnce(out1);
check("first run exits 0", r1.status === 0, r1.stderr.trim());
const text1 = readFileSync(join(out1, "entry.txt"), "utf8");

// 3. Gate: UTF-8 text, 1–280 characters, not only whitespace.
const len = [...text1].length;
check("entry is 1–280 chars", len >= 1 && len <= 280, `${len} chars`);
check("entry is not only whitespace", text1.trim().length > 0);

// 4. Single clean sentence: exactly one sentence-ending period, at the end.
const trimmed = text1.trim();
check(
  "single sentence (one trailing period)",
  (trimmed.match(/\./g) || []).length === 1 && trimmed.endsWith("."),
  trimmed,
);

// 5. Determinism: second run into a fresh dir writes byte-identical text.
const r2 = runOnce(out2);
check("second run exits 0", r2.status === 0, r2.stderr.trim());
const text2 = readFileSync(join(out2, "entry.txt"), "utf8");
check("deterministic output", text1 === text2);

rmSync(out1, { recursive: true, force: true });
rmSync(out2, { recursive: true, force: true });

console.log(failures === 0 ? "ALL TESTS GREEN" : `${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
