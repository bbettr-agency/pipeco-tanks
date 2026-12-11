#!/usr/bin/env node
/**
 * Build-time guard (runs as `prebuild`, also `npm run images:check`).
 * Fails the build — rather than letting a page silently fall back to an
 * oversized original — when the static image set is missing, stale or wrong.
 * Uses no image libraries: WebP dimensions are read from the file header.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { MANIFEST, RUNTIME_MANIFEST, OUT_DIR, ROOT, findMaster, hashFor, qualityFor, referencedKeys, variantPath, widthsFor } from "./config.mjs";

const errors = [];
const fail = (m) => errors.push(m);

/** Width/height from a WebP header (VP8, VP8L or VP8X). */
function webpSize(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") {
    const b = buf.readUInt32LE(21);
    return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
  }
  if (chunk === "VP8X") return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
  return null;
}

if (!existsSync(MANIFEST)) {
  console.error("✗ lib/image-manifest.json is missing — run `npm run images`.");
  process.exit(1);
}
const { images } = JSON.parse(readFileSync(MANIFEST, "utf8"));
const refs = referencedKeys();
const expectedFiles = new Set();

for (const key of refs) {
  const entry = images[key];
  if (!entry) { fail(`${key}: referenced in code but has no static variants`); continue; }
  const master = findMaster(key);
  if (!master) { fail(`${key}: master file not found`); continue; }
  if (hashFor(master, key) !== entry.hash) { fail(`${key}: master or settings changed since generation`); continue; }
  if (entry.quality !== qualityFor(key)) fail(`${key}: quality setting changed since generation`);
  const wanted = widthsFor(entry.width);
  const have = entry.variants.map((v) => v.w);
  if (JSON.stringify(wanted) !== JSON.stringify(have)) fail(`${key}: variant widths ${have} ≠ expected ${wanted}`);
  for (const v of entry.variants) {
    if (v.src !== variantPath(key, entry.hash, v.w)) fail(`${key}: unexpected variant path ${v.src}`);
    if (v.w > entry.width) fail(`${key}: ${v.w}px variant would upscale a ${entry.width}px master`);
    const file = join(ROOT, "public", v.src);
    expectedFiles.add(file);
    if (!existsSync(file)) { fail(`${key}: missing file ${v.src}`); continue; }
    const size = webpSize(readFileSync(file));
    if (!size) fail(`${v.src}: not a valid WebP`);
    else if (size.w !== v.w || size.h !== v.h) fail(`${v.src}: real ${size.w}×${size.h} ≠ manifest ${v.w}×${v.h}`);
  }
}
// The compact runtime manifest must describe exactly the same variants.
const runtime = existsSync(RUNTIME_MANIFEST) ? JSON.parse(readFileSync(RUNTIME_MANIFEST, "utf8")) : null;
if (!runtime) fail("lib/image-manifest.runtime.json is missing — run `npm run images`");
else {
  for (const [key, entry] of Object.entries(images)) {
    const r = runtime[key];
    if (!r || r[0] !== entry.hash || JSON.stringify(r[1]) !== JSON.stringify(entry.variants.map((v) => v.w))) {
      fail(`${key}: runtime manifest out of date — run \`npm run images\``);
    }
  }
  for (const key of Object.keys(runtime)) if (!images[key]) fail(`${key}: stale runtime manifest entry`);
}
for (const key of Object.keys(images)) {
  if (!refs.includes(key)) fail(`${key}: in manifest but no longer referenced — run \`npm run images\``);
}
(function orphans(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) orphans(p);
    else if (!expectedFiles.has(p)) fail(`orphan file ${p.slice(ROOT.length - 1)} — run \`npm run images\``);
  }
})(OUT_DIR);

if (errors.length) {
  console.error(`✗ Static image check failed (${errors.length}):\n  ${errors.join("\n  ")}\n  Fix: npm run images`);
  process.exit(1);
}
console.log(`✓ Static images valid: ${refs.length} images, ${expectedFiles.size} variants, dimensions verified.`);
