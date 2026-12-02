/* eslint-disable @next/next/no-img-element */
import { cn } from "@/utils/cn";

/**
 * Funnel photograph served as pre-sized static WebP files.
 *
 * Why not next/image here: on Vercel, /_next/image returns HTTP 402 (Payment
 * Required) once the account's Image Optimization allowance is used up, which
 * left the funnel hero blank on the preview. The funnel is paid-traffic
 * critical, so its photos are pre-optimised at build-asset level
 * (public/images/funnel, generated from the approved originals) and served
 * directly with a responsive srcset — no runtime optimiser dependency.
 */
export type FunnelImg = { name: string; widths: number[] };

export function funnelSrc(img: FunnelImg, w?: number): string {
  return `/images/funnel/${img.name}-${w ?? Math.max(...img.widths)}.webp`;
}

export default function FunnelImage({
  img,
  alt,
  sizes,
  priority = false,
  className,
  style,
}: {
  img: FunnelImg;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const sorted = [...img.widths].sort((a, b) => a - b);
  return (
    <img
      src={funnelSrc(img)}
      srcSet={sorted.map((w) => `${funnelSrc(img, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // React 18 types lack fetchPriority on <img>; set via the lowercase DOM attribute.
      {...(priority ? { fetchpriority: "high" } : {})}
      className={cn("absolute inset-0 h-full w-full object-cover", className)}
      style={style}
    />
  );
}
