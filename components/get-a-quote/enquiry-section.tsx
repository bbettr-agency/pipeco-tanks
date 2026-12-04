import { Mail, Phone } from "lucide-react";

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
      <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:py-14 md:py-24 lg:px-10">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-12 lg:gap-14">
          <div className="px-2 text-center sm:px-0 lg:col-span-5 lg:pt-6 lg:text-left">
            <div className="mb-3 flex items-center justify-center gap-3 sm:mb-5 lg:justify-start">
              <span aria-hidden className="h-px w-10 bg-brass" />
              <span className="font-body text-sm font-medium text-sage">Project enquiry</span>
            </div>
            <h2
              id="enquiry-heading"
              tabIndex={-1}
              data-enquiry-focus
              className="font-display text-[2.1rem] font-bold leading-[1.06] tracking-tightest focus:outline-none sm:text-4xl md:text-5xl"
            >
              Request a project quote.
            </h2>
            <p className="mx-auto mt-3 max-w-md font-body text-base leading-6 text-white/75 sm:hidden">
              Three short steps – your contact details come last.
            </p>
            <p className="mx-auto mt-5 hidden max-w-md font-body text-[17px] leading-7 text-white/75 sm:block md:text-lg md:leading-8 lg:mx-0">
              Three short steps. Tell us what you need and where, and our team will
              be in touch to discuss your project.
            </p>

            <ul className="mt-8 hidden space-y-3.5 text-left lg:block">
              {reassurance.map((r) => (
                <li key={r} className="flex gap-3 font-body leading-7 text-white/75">
                  <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-brass" />
                  {r}
                </li>
              ))}
            </ul>

            <div className="mt-10 hidden border-t border-white/15 pt-8 lg:block">
              <p className="font-body text-sm text-white/50">Prefer to talk to us directly?</p>
              <div className="mt-3 font-body">
                <a href={tel} className="flex min-h-[44px] items-center gap-3 text-white transition-colors hover:text-brass-light">
                  <Phone className="h-4 w-4 text-sage" strokeWidth={1.75} />
                  {funnelContact.phoneDisplay}
                </a>
                <a
                  href={`mailto:${funnelContact.email}`}
                  className="flex min-h-[44px] items-center gap-3 text-white transition-colors hover:text-brass-light"
                >
                  <Mail className="h-4 w-4 text-sage" strokeWidth={1.75} />
                  {funnelContact.email}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {/* Generous card width; equal 16px gutters on phones. */}
            <FunnelForm />
          </div>
        </div>
      </div>
    </section>
  );
}
