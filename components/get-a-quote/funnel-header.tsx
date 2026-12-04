"use client";

import Image from "next/image";
import { Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Container from "@/components/layout/container";
import { FUNNEL_PATH, funnelContact } from "@/config/funnel-config";
import { siteConfig } from "@/config/site-config";
import EnquiryButton from "./cta";

/**
 * Minimal funnel header — logo, verified phone number and the single quote
 * action. No site navigation, dropdowns or outbound links. On the thank-you
 * page the quote action is dropped (the enquiry is already in).
 */
export default function FunnelHeader() {
  const onFunnel = usePathname() === FUNNEL_PATH;

  // Phones only: slide the header away while scrolling down (so it never
  // competes with the sticky quote bar) and bring it back on any scroll up.
  // Transform-only, so there is no layout shift; rAF-throttled with a small
  // dead-zone so it does not flicker on tiny scroll jitter.
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const dy = y - lastY.current;
        if (y < 120) setHidden(false);
        else if (dy > 8) setHidden(true);
        else if (dy < -8) setHidden(false);
        if (Math.abs(dy) > 8 || y < 120) lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      data-hidden={hidden || undefined}
      className="sticky top-0 z-50 border-b transition-transform duration-300 ease-house motion-reduce:transition-none max-md:data-[hidden]:-translate-y-full border-ink/[0.06] bg-white/95 shadow-header backdrop-blur-sm supports-[backdrop-filter]:bg-white/90"
    >
      <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
        <Image
          src="/brand/pipeco-logo.png"
          unoptimized
          alt={siteConfig.businessName}
          width={247}
          height={120}
          priority
          className="h-10 w-auto md:h-12"
        />

        <div className="flex items-center gap-3 md:gap-6">
          <a
            href={`tel:${funnelContact.phone.replace(/\s+/g, "")}`}
            className="group inline-flex items-center gap-2 rounded-[10px] font-body text-[15px] font-medium text-forest-base transition-colors hover:text-forest-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
            aria-label={`Call Pipeco on ${funnelContact.phoneDisplay}`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-forest-base/15 transition-colors group-hover:border-forest-base/40 md:h-auto md:w-auto md:border-0">
              <Phone className="h-[18px] w-[18px] text-forest-muted" strokeWidth={1.75} />
            </span>
            <span className="hidden sm:inline">{funnelContact.phoneDisplay}</span>
          </a>
          {onFunnel && (
            <EnquiryButton size="md" arrow={false} className="hidden md:inline-flex">
              Request a Quote
            </EnquiryButton>
          )}
        </div>
      </Container>
    </header>
  );
}
