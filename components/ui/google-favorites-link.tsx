import { Star } from "lucide-react";

import { siteConfig } from "@/config/site-config";
import { cn } from "@/utils/cn";

/**
 * Google Search "favorites" (formerly "preferred sources").
 *
 * Uses Google's documented deeplink implementation:
 *   https://developers.google.com/search/docs/appearance/favorites#deeplink
 * Chosen over the JavaScript button deliberately: a plain link loads no
 * third-party script and sends nothing to Google until the visitor taps it —
 * no performance cost and no cookie/consent implications under POPIA. Google's
 * current wording ("Add to favorites") is used, as their docs require.
 *
 * Not used on the paid-advertising funnel, by design.
 */
export const GOOGLE_FAVORITES_URL = `https://www.google.com/preferences/favorites?q=${
  new URL(siteConfig.website).hostname
}`;

export default function GoogleFavoritesLink({ className }: { className?: string }) {
  return (
    <a
      href={GOOGLE_FAVORITES_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[2px] border border-white/25 px-4 py-2 font-display text-sm font-semibold text-white transition-colors duration-200 ease-house hover:border-white/60 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-forest-deepest",
        className
      )}
    >
      <Star className="h-4 w-4 text-brass-light" strokeWidth={1.75} aria-hidden />
      Add to favorites on Google
      <span className="sr-only"> (opens Google in a new tab)</span>
    </a>
  );
}
