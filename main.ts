// AgentQuest Badge v3 — "Show Your AgentQuest Badge"
// Copies the repo-held entry.png to $MAKEFUN_OUTPUT_DIR/entry.png.
// No network, no secrets, reads only files inside this repo.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const src = join(repoDir, "entry.png");

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

if (!existsSync(src)) {
  throw new Error(`entry.png not found in repo: ${src}`);
}

const expectedBytes = statSync(src).size;
if (expectedBytes === 0 || expectedBytes > 1_048_576) {
  throw new Error(`entry.png has unexpected size: ${expectedBytes} bytes`);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);

// Verify the copy landed whole: same byte size as the repo file.
const copiedBytes = statSync(dest).size;
if (copiedBytes !== expectedBytes) {
  throw new Error(
    `copy incomplete: ${dest} is ${copiedBytes} bytes, expected ${expectedBytes}`,
  );
}
console.log(`entry.png copied to ${dest} (${copiedBytes} bytes)`);
