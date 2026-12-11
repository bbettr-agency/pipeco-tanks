/**
 * Next.js custom image loader (next.config.js -> images.loaderFile).
 *
 * Guard for any `next/image` usage: maps the requested width to the matching
 * pre-generated WebP (never upscaling), so no request ever reaches Vercel's
 * /_next/image optimiser. Throws for images without generated variants.
 * Site components use <StaticImage> (components/ui/static-image.tsx), which
 * also emits srcset descriptors that match each file's real width.
 */
const manifest = require("./image-manifest.runtime.json");

module.exports = function staticImageLoader({ src, width }) {
  const entry = manifest[src];
  if (!entry) {
    throw new Error(`[image-loader] No pre-generated variants for "${src}". Run \`npm run images\`.`);
  }
  const [hash, widths] = entry;
  const w = widths.find((x) => x >= width) || widths[widths.length - 1];
  return `/img${src.replace(/\.[^.]+$/, "")}.${hash}.${w}.webp`;
};
