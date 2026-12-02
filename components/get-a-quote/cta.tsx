"use client";

import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/utils/cn";
import { EnquiryLink } from "./funnel-context";

/** Same classes as the site's primary <Button> (brass = the quote action). */
export const primaryCta =
  "group inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-brass font-display font-semibold tracking-tight text-ink transition-[background-color,border-color,color] duration-200 ease-house hover:bg-brass-dark hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2";

const sizes = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-[15px]",
} as const;

/** Primary CTA that scrolls to the in-page enquiry form. */
export default function EnquiryButton({
  children,
  size = "lg",
  className,
  arrow = true,
}: {
  children: ReactNode;
  size?: keyof typeof sizes;
  className?: string;
  arrow?: boolean;
}) {
  return (
    <EnquiryLink className={cn(primaryCta, sizes[size], className)}>
      <span>{children}</span>
      {arrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-house group-hover:translate-x-1" />
      )}
    </EnquiryLink>
  );
}
