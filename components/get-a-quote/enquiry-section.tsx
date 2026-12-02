import { Mail, Phone } from "lucide-react";

import Container from "@/components/layout/container";
import { ENQUIRY_ANCHOR, funnelContact } from "@/config/funnel-config";
import FunnelForm from "./funnel-form";

const reassurance = [
  "Start with your project – contact details come last.",
  "Not sure which tank or size? Choose “not sure” and we’ll advise.",
  "Your enquiry goes straight to the Pipeco project team.",
];

/** 08 — Dedicated project enquiry (the primary conversion component). */
export default function EnquirySection() {
  const tel = `tel:${funnelContact.phone.replace(/\s+/g, "")}`;

  return (
    <section
      id={ENQUIRY_ANCHOR}
      aria-labelledby="enquiry-heading"
      className="bg-forest-deepest text-white"
    >
      <Container className="py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5 lg:pt-4">
            <div className="mb-5 flex items-center gap-3">
              <span aria-hidden className="h-px w-10 bg-brass" />
              <span className="font-body text-sm font-medium text-sage">Project enquiry</span>
            </div>
            <h2
              id="enquiry-heading"
              tabIndex={-1}
              data-enquiry-focus
              className="font-display text-4xl font-bold leading-[1.06] tracking-tightest focus:outline-none md:text-5xl"
            >
              Request a project quote.
            </h2>
            <p className="mt-6 max-w-md font-body text-lg leading-8 text-white/70">
              Three short steps. Tell us what you need and where, and our team will
              be in touch to discuss your project.
            </p>

            <ul className="mt-8 space-y-3.5">
              {reassurance.map((r) => (
                <li key={r} className="flex gap-3 font-body leading-7 text-white/75">
                  <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-brass" />
                  {r}
                </li>
              ))}
            </ul>

            <div className="mt-10 hidden border-t border-white/12 pt-8 lg:block">
              <p className="font-body text-sm text-white/50">Prefer to talk to us directly?</p>
              <div className="mt-4 space-y-3 font-body">
                <a href={tel} className="flex items-center gap-3 text-white transition-colors hover:text-brass-light">
                  <Phone className="h-4 w-4 text-sage" strokeWidth={1.75} />
                  {funnelContact.phoneDisplay}
                </a>
                <a
                  href={`mailto:${funnelContact.email}`}
                  className="flex items-center gap-3 text-white transition-colors hover:text-brass-light"
                >
                  <Mail className="h-4 w-4 text-sage" strokeWidth={1.75} />
                  {funnelContact.email}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FunnelForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
