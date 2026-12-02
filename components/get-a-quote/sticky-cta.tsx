"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";

import { useConsent } from "@/components/analytics/consent";
import { ENQUIRY_ANCHOR, funnelContact } from "@/config/funnel-config";
import { cn } from "@/utils/cn";
import EnquiryButton from "./cta";

/**
 * Mobile-only sticky quote bar. Appears once the hero CTA has scrolled away,
 * hides while the enquiry form is on screen (so it never covers form controls)
 * and while the cookie banner is open (so the two never overlap). Respects the
 * bottom safe area. Off-screen bars are inert.
 */
export default function StickyCta() {
  const { bannerOpen } = useConsent();
  const [pastHero, setPastHero] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("funnel-hero");
    const form = document.getElementById(ENQUIRY_ANCHOR);
    const observers: IntersectionObserver[] = [];
    if (hero) {
      const o = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), {
        rootMargin: "0px 0px -35% 0px",
      });
      o.observe(hero);
      observers.push(o);
    }
    if (form) {
      const o = new IntersectionObserver(([e]) => setFormVisible(e.isIntersecting), {
        threshold: 0,
      });
      o.observe(form);
      observers.push(o);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const show = pastHero && !formVisible && !bannerOpen;

  // `inert` keeps the off-screen bar out of the tab order (set directly: React
  // 18 does not accept it as a boolean prop).
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    barRef.current?.toggleAttribute("inert", !show);
  }, [show]);

  return (
    <div
      ref={barRef}
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-forest-deepest/95 px-4 pt-3 backdrop-blur-sm transition-transform duration-300 ease-house motion-reduce:transition-none md:hidden",
        "pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        show ? "translate-y-0" : "translate-y-full"
      )}
    >
      <div className="flex items-center gap-3">
        <a
          href={`tel:${funnelContact.phone.replace(/\s+/g, "")}`}
          aria-label={`Call Pipeco on ${funnelContact.phoneDisplay}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-white/25 text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
        >
          <Phone className="h-5 w-5" strokeWidth={1.75} />
        </a>
        <EnquiryButton className="h-12 flex-1">Request a Project Quote</EnquiryButton>
      </div>
    </div>
  );
}
