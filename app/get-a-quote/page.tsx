import type { Metadata } from "next";

import Faq from "@/components/ui/faq";
import { FunnelProvider } from "@/components/get-a-quote/funnel-context";
import SolutionPicker from "@/components/get-a-quote/solution-picker";
import EnquirySection from "@/components/get-a-quote/enquiry-section";
import StickyCta from "@/components/get-a-quote/sticky-cta";
import {
  FunnelFinalCta,
  FunnelHero,
  FunnelIndustries,
  FunnelProcess,
  FunnelProjects,
  FunnelWhy,
  TrustStrip,
} from "@/components/get-a-quote/sections";
import { FUNNEL_PATH, funnelFaqs } from "@/config/funnel-config";
import { createMetadata } from "@/lib/metadata";

const base = createMetadata({
  title: "Request a Water Tank Quote",
  description:
    "GRP, pressed steel and stainless steel sectional water tanks with turnkey installation for commercial, industrial, mining and infrastructure projects across South Africa. Request a project quote.",
  path: FUNNEL_PATH,
});

// Paid-traffic landing page: kept out of search indexes (and the sitemap) for
// now, but links stay followable and robots.txt still allows ad crawlers in.
export const metadata: Metadata = {
  ...base,
  robots: { index: false, follow: true },
};

export default function GetAQuotePage() {
  return (
    <FunnelProvider>
      <main>
        <FunnelHero />
        <TrustStrip />
        <SolutionPicker />
        <FunnelIndustries />
        <FunnelProjects />
        <FunnelWhy />
        <FunnelProcess />
        <EnquirySection />
        <Faq
          items={[...funnelFaqs]}
          overline="FAQs"
          title="Questions before you enquire."
          description="Straight answers to what we’re asked most. Anything else – just ask in your enquiry."
        />
        <FunnelFinalCta />
      </main>
      <StickyCta />
    </FunnelProvider>
  );
}
