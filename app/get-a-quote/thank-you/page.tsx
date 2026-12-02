import type { Metadata } from "next";

import Container from "@/components/layout/container";
import Button from "@/components/ui/button";
import LeadConversion from "@/components/funnel/lead-conversion";
import { FUNNEL_THANK_YOU_PATH } from "@/config/funnel-config";
import { createMetadata } from "@/lib/metadata";

export const metadata: Metadata = createMetadata({
  title: "Enquiry received",
  description: "Your project enquiry has been received by Pipeco Tanks South Africa.",
  path: FUNNEL_THANK_YOU_PATH,
  noindex: true, // noindex, nofollow — and not in the sitemap
});

const nextSteps = [
  "Our team reviews your project requirements.",
  "We contact you to discuss the appropriate solution.",
  "We work towards preparing a quotation based on your requirements.",
];

/**
 * Funnel confirmation. Reached only after the funnel form receives a
 * server-confirmed success. Shows no customer data and carries none in the URL.
 * <LeadConversion /> consumes the one-time, non-PII signal the form stored, so
 * direct visits, refreshes and back/forward navigation never count as leads.
 */
export default function FunnelThankYouPage() {
  return (
    <main className="bg-forest-deepest text-white">
      <LeadConversion />

      <Container className="py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex items-center justify-center gap-3">
            <span aria-hidden className="h-px w-10 bg-brass" />
            <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-brass-light">
              Enquiry received
            </span>
            <span aria-hidden className="h-px w-10 bg-brass" />
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tightest md:text-5xl lg:text-[3.5rem]">
            Thank you for your enquiry.
          </h1>
          <p className="mx-auto mt-6 max-w-xl font-body text-lg leading-8 text-white/75">
            Your project enquiry has been successfully received by the Pipeco team. We
            will review your requirements and contact you to discuss the next steps.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-3xl border-t border-white/15 pt-10">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-sage">
            What happens next?
          </h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {nextSteps.map((s, i) => (
              <li key={s} className="border-t border-white/10 pt-5 md:border-t-0 md:pt-0">
                <span className="font-display text-sm font-semibold tabular-nums text-brass-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 font-body leading-7 text-white/80">{s}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14 text-center">
          <Button href="/" variant="primary" size="lg" radius="sm" className="!rounded-[10px]" withArrow>
            Visit the Pipeco Website
          </Button>
        </div>
      </Container>
    </main>
  );
}
