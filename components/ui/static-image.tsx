"use client";

import type { CSSProperties } from "react";
import ReactDOM from "react-dom";

import { getStaticImage } from "@/lib/static-image";

/**
 * Drop-in replacement for the `next/image` props this site uses, serving
 * pre-generated static WebP variants (no Vercel image optimisation).
 *
 * A client component, like next/image: the `priority` preload is issued only
 * when the page actually renders (emitted into the HTML head during SSR), never
 * as a hint inside prefetched route payloads — which would otherwise download
 * the hero photos of every page a visible <Link> points to.
 *
 * Mirrors next/image's output: `fill` positioning, lazy loading by default,
 * `priority` -> eager + fetchpriority=high + <link rel="preload" imagesrcset>,
 * decoding="async". Unlike next/image with a custom loader, every srcset
 * descriptor is the file's real width, and no width exceeds the original.
 * `quality` is accepted for API compatibility; quality is set per image in
 * scripts/images/config.mjs.
 */
type Props = {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  className?: string;
  style?: CSSProperties;
};

export default function StaticImage({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className,
  style,
}: Props) {
  const img = getStaticImage(src);
  const srcSet = img.variants.map((v) => `${v.src} ${v.w}w`).join(", ");
  const sizesAttr = sizes ?? (fill ? "100vw" : width ? `${width}px` : undefined);
  const fallback = img.variants[img.variants.length - 1].src;

  if (priority) {
    ReactDOM.preload(fallback, {
      as: "image",
      imageSrcSet: srcSet,
      imageSizes: sizesAttr,
      fetchPriority: "high",
    } as Parameters<typeof ReactDOM.preload>[1]);
  }

  return (
    // Attribute order matters (same as next/image): React applies props in
    // order on client-rendered images, so `loading`, `sizes` and `srcSet` must
    // be set before `src` — otherwise the browser starts an eager download of
    // the fallback before it knows the image is lazy and responsive.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      loading={priority ? undefined : "lazy"}
      {...(priority ? { fetchpriority: "high" } : {})}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      decoding="async"
      data-nimg={fill ? "fill" : "1"}
      className={className}
      style={
        fill
          ? { position: "absolute", height: "100%", width: "100%", left: 0, top: 0, right: 0, bottom: 0, color: "transparent", ...style }
          : { color: "transparent", ...style }
      }
      sizes={sizesAttr}
      srcSet={srcSet}
      src={fallback}
    />
  );
}
