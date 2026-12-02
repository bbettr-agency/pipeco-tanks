"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { funnelProjects } from "@/config/funnel-config";
import { cn } from "@/utils/cn";
import FunnelImage from "./funnel-image";

/**
 * Mobile project gallery — native scroll-snap swipe (no JS scrolling during a
 * swipe), with a slide counter, 44px previous/next controls and dots so the
 * gallery is obviously swipeable and operable without swiping.
 */
export default function ProjectCarousel({ className }: { className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = funnelProjects.length;

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  }

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className={className} role="region" aria-roledescription="carousel" aria-label="Pipeco installations">
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {funnelProjects.map((p, i) => (
          <figure
            key={p.img.name}
            className="w-full shrink-0 snap-center"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-shell">
              <FunnelImage img={p.img} alt={p.alt} sizes="100vw" />
            </div>
            <figcaption className="mt-3 font-body text-sm text-graphite">{p.caption}</figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-hidden>
          {funnelProjects.map((p, i) => (
            <span
              key={p.img.name}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === active ? "w-6 bg-forest-base" : "w-1.5 bg-forest-base/25"
              )}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 font-body text-sm tabular-nums text-graphite" aria-live="polite">
            {active + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => go(Math.max(0, active - 1))}
            disabled={active === 0}
            aria-label="Previous photo"
            className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-forest-base/20 text-forest-base transition-colors hover:bg-forest-base hover:text-white disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-forest-base"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(Math.min(total - 1, active + 1))}
            disabled={active === total - 1}
            aria-label="Next photo"
            className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-forest-base/20 text-forest-base transition-colors hover:bg-forest-base hover:text-white disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-forest-base"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
