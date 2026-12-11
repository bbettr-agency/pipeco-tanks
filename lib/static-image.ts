import manifest from "./image-manifest.runtime.json";

/**
 * Runtime lookup into the pre-generated static image set (scripts/images/).
 * Uses the compact runtime manifest ({ key: [hash, widths] }, a few KB) so it
 * is cheap to ship to the browser. The build-time validator guarantees it
 * matches the generated files exactly.
 *
 * Throws — failing the static build — instead of silently serving an
 * oversized original when an image has no generated variants.
 */
export type StaticVariant = { w: number; src: string };

const images = manifest as unknown as Record<string, [string, number[]]>;

/** Same formula as scripts/images/config.mjs → variantPath (checked at build). */
const variantSrc = (key: string, hash: string, w: number) =>
  `/img${key.replace(/\.[^.]+$/, "")}.${hash}.${w}.webp`;

export function getStaticImage(src: string): { variants: StaticVariant[] } {
  const entry = images[src];
  if (!entry) {
    throw new Error(
      `[static-image] No pre-generated variants for "${src}". Run \`npm run images\` and commit the result.`
    );
  }
  const [hash, widths] = entry;
  return { variants: widths.map((w) => ({ w, src: variantSrc(src, hash, w) })) };
}

/** Smallest variant at least `width` px wide; never upscales beyond the master. */
export function variantFor(src: string, width: number): StaticVariant {
  const { variants } = getStaticImage(src);
  return variants.find((v) => v.w >= width) ?? variants[variants.length - 1];
}
