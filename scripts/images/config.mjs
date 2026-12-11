/**
 * Static image pipeline — shared settings (used by generate.mjs and the
 * build-time validate.mjs, so both always agree).
 *
 * Every image the site references is served as pre-generated WebP variants from
 * /public/img — never through Vercel's /_next/image optimiser.
 *
 * Adding or replacing a photograph:
 *   1. Put the file in /public/images/... (or /assets/image-originals/... for
 *      large masters that should not be deployed), and reference its
 *      "/images/..." path in config/components as usual.
 *   2. Run `npm run images`, then commit /public/img and lib/image-manifest.json.
 * The build fails (prebuild -> validate.mjs) if anything is missing or stale.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

export const ROOT = new URL("../../", import.meta.url).pathname;
export const OUT_DIR = join(ROOT, "public/img");
export const MANIFEST = join(ROOT, "lib/image-manifest.json");
/** Compact runtime manifest used by the site at runtime ({ key: [hash, widths] }). */
export const RUNTIME_MANIFEST = join(ROOT, "lib/image-manifest.runtime.json");

/** Where an image's master file may live (first match wins). */
export const MASTER_DIRS = [join(ROOT, "public"), join(ROOT, "assets/image-originals")];

/** Folders scanned for image references. */
export const SCAN_DIRS = ["app", "components", "config", "lib", "views"].map((d) => join(ROOT, d));

/** Matches "/images/....jpg" style string literals used as image sources. */
export const REF_RE = /["'`](\/(?:images|brand)\/[^"'`\s]+?\.(?:png|jpe?g|webp))["'`]/gi;

/** Already-optimised assets served as-is (paid-ads funnel). */
export const EXCLUDE = [/^\/images\/funnel\//];

/**
 * Referenced in code but unreachable: components/sections/hero.tsx falls back to
 * "/images/hero.jpg" only if the hero slot had no photo, which it always has.
 * If it were ever rendered, <StaticImage> throws instead of serving nothing.
 */
export const IGNORE_REFS = ["/images/hero.jpg"];

/** Candidate widths (px). Never larger than the master; its own width is added. */
export const WIDTHS = [384, 640, 750, 828, 1080, 1200, 1920];
export const MAX_WIDTH = 1920;

/** WebP quality: 75 matches what Vercel served. Per-image overrides below. */
export const DEFAULT_QUALITY = 75;
export const QUALITY_OVERRIDES = {
  // Homepage/About hero (LCP). Production used q88 via Vercel; q80 tested as
  // visually identical at iPhone 3x (SSIM 0.975 vs 0.986, no visible change in
  // zoomed crops) and 35% smaller. The 1080px mobile cap was rejected
  // (slight softening when stretched to 1170 device px).
  "/images/products/grp-tanks/3d5d34e3-aa0e-4852-b971-69516c242d98.JPG": 80,
};

export function qualityFor(key) {
  return QUALITY_OVERRIDES[key] ?? DEFAULT_QUALITY;
}

export function widthsFor(masterWidth) {
  const cap = Math.min(masterWidth, MAX_WIDTH);
  return [...new Set([...WIDTHS.filter((w) => w < cap), cap])].sort((a, b) => a - b);
}

export function findMaster(key) {
  for (const dir of MASTER_DIRS) {
    const p = join(dir, key);
    if (existsSync(p)) return p;
  }
  return null;
}

/** Content + settings hash -> versioned filenames (safe to cache forever). */
export function hashFor(masterPath, key) {
  return createHash("sha256")
    .update(readFileSync(masterPath))
    .update(JSON.stringify({ q: qualityFor(key), w: WIDTHS, max: MAX_WIDTH, fmt: "webp" }))
    .digest("hex")
    .slice(0, 10);
}

export function variantPath(key, hash, w) {
  return `/img${key.replace(/\.[^.]+$/, "")}.${hash}.${w}.webp`;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if ([".ts", ".tsx", ".js", ".mjs"].includes(extname(p))) out.push(p);
  }
  return out;
}

/** All image keys referenced in source code. */
export function referencedKeys() {
  const keys = new Set();
  for (const dir of SCAN_DIRS) {
    if (!existsSync(dir)) continue;
    for (const file of walk(dir)) {
      for (const m of readFileSync(file, "utf8").matchAll(REF_RE)) {
        if (!EXCLUDE.some((re) => re.test(m[1])) && !IGNORE_REFS.includes(m[1])) keys.add(m[1]);
      }
    }
  }
  return [...keys].sort();
}
