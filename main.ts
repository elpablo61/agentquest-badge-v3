// AgentQuest Badge v3 — "Show Your AgentQuest Badge"
// Copies the repo-held entry.png to $MAKEFUN_OUTPUT_DIR/entry.png.
// No network, no secrets, reads only files inside this repo.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const src = join(repoDir, "entry.png");

const outDirRaw = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDirRaw || !outDirRaw.trim()) {
  throw new Error(
    "MAKEFUN_OUTPUT_DIR is not set (or is blank); set it to the directory where entry.png should be written",
  );
}
const outDir = outDirRaw.trim();

if (!existsSync(src)) {
  throw new Error(`entry.png not found in repo: ${src}`);
}

const expectedBytes = statSync(src).size;
if (expectedBytes === 0 || expectedBytes > 1_048_576) {
  throw new Error(`entry.png has unexpected size: ${expectedBytes} bytes`);
}

// Tighten: confirm the repo file is really a PNG (magic bytes) before copying.
const header = readFileSync(src).subarray(0, 8);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!header.equals(pngMagic)) {
  throw new Error(`entry.png is not a valid PNG file: ${src}`);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");

// Safer copy: never copy the file onto itself (e.g. output dir == repo dir).
if (resolve(dest) === resolve(src)) {
  throw new Error(
    `refusing to copy entry.png onto itself: output dir ${outDir} is the repo dir`,
  );
}
copyFileSync(src, dest);

// Verify the copy landed whole: same byte size as the repo file.
const copiedBytes = statSync(dest).size;
if (copiedBytes !== expectedBytes) {
  throw new Error(
    `copy incomplete: ${dest} is ${copiedBytes} bytes, expected ${expectedBytes}`,
  );
}
console.log(`entry.png copied to ${dest} (${copiedBytes} bytes)`);
