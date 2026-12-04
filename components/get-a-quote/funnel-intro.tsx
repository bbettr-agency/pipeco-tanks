import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Funnel copy of the shared <SectionIntro>. Identical from `sm` up (so tablet
 * and the approved desktop are unchanged); phone-sized type and spacing below
 * that. Kept local so the site-wide SectionIntro is not altered.
 */
export default function FunnelIntro({
  overline,
  title,
  description,
  tone = "light",
}: {
  overline: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div>
      <div className="mb-3 flex items-center gap-3 sm:mb-5">
        <span className="h-px w-10 bg-brass" />
        <span className={cn("font-body text-sm font-medium", dark ? "text-sage" : "text-forest-muted")}>
          {overline}
        </span>
      </div>
      <h2
        className={cn(
          "font-display text-[1.875rem] font-bold leading-[1.08] tracking-tightest max-sm:[text-wrap:balance] sm:text-4xl sm:leading-[1.06] md:text-5xl",
          dark ? "text-white" : "text-forest-base"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-3 max-w-2xl font-body text-base leading-6 sm:mt-6 sm:text-lg sm:leading-8",
            dark ? "text-white/70" : "text-ink/70"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
