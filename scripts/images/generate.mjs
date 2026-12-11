#!/usr/bin/env node
/**
 * Generates responsive WebP variants for every referenced image and writes
 * lib/image-manifest.json. Repeatable: unchanged images are skipped (same
 * versioned filename), stale variants are removed. Usage: `npm run images`.
 */
import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import {
  MANIFEST, RUNTIME_MANIFEST, OUT_DIR, ROOT, findMaster, hashFor, qualityFor, referencedKeys, variantPath, widthsFor,
} from "./config.mjs";

const images = {};
const keep = new Set();
let made = 0;
let skipped = 0;
const missing = [];

for (const key of referencedKeys()) {
  const master = findMaster(key);
  if (!master) { missing.push(key); continue; }
  const meta = await sharp(master).metadata();
  const hash = hashFor(master, key);
  const quality = qualityFor(key);
  const variants = [];
  for (const w of widthsFor(meta.width)) {
    const src = variantPath(key, hash, w);
    const file = join(ROOT, "public", src);
    keep.add(file);
    const h = Math.round((meta.height * w) / meta.width);
    if (!existsSync(file)) {
      mkdirSync(dirname(file), { recursive: true });
      await sharp(master)
        .rotate() // respect EXIF orientation
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality, effort: 6, smartSubsample: true })
        .toFile(file);
      made++;
    } else skipped++;
    const real = await sharp(file).metadata();
    variants.push({ w: real.width, h: real.height, src });
  }
  images[key] = {
    width: meta.width,
    height: meta.height,
    hash,
    quality,
    master: relative(ROOT, master),
    variants,
  };
}

if (missing.length) {
  console.error(`✗ No master file found for:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

// Remove variants that are no longer referenced (old versions / removed images).
let removed = 0;
function prune(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) prune(p);
    else if (!keep.has(p)) { unlinkSync(p); removed++; }
  }
}
prune(OUT_DIR);

writeFileSync(MANIFEST, JSON.stringify({ version: 1, images }, null, 2) + "\n");
// Compact runtime manifest (shipped to the browser): version hash + widths only.
const runtime = Object.fromEntries(
  Object.entries(images).map(([k, v]) => [k, [v.hash, v.variants.map((x) => x.w)]])
);
writeFileSync(RUNTIME_MANIFEST, JSON.stringify(runtime) + "\n");
console.log(
  `✓ ${Object.keys(images).length} images · ${made} variants generated, ${skipped} unchanged, ${removed} stale removed → lib/image-manifest.json`
);
