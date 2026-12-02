import Image from "next/image";
import Link from "next/link";

import Container from "@/components/layout/container";
import { CookiePreferences } from "@/components/analytics/consent";
import { siteConfig } from "@/config/site-config";

/** Minimal funnel footer — verified company details and policy controls only. */
export default function FunnelFooter() {
  const year = new Date().getFullYear();
  const tel = `tel:${siteConfig.phone.replace(/\s+/g, "")}`;

  return (
    <footer className="bg-forest-deepest pb-24 text-white md:pb-0">
      <Container className="py-12 md:py-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Image
              src="/brand/pipeco-logo.png"
          unoptimized
              alt={siteConfig.businessName}
              width={247}
              height={120}
              className="h-12 w-auto"
            />
            <p className="mt-5 max-w-xs font-body text-sm leading-6 text-white/55">
              {siteConfig.businessName}
              <br />
              {siteConfig.address}, {siteConfig.locality}, {siteConfig.region}{" "}
              {siteConfig.postalCode}
            </p>
          </div>

          <ul className="space-y-2.5 font-body text-sm text-white/75">
            <li>
              <a href={tel} className="transition-colors hover:text-brass-light">
                {siteConfig.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="transition-colors hover:text-brass-light"
              >
                {siteConfig.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.businessName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/privacy-policy"
              className="underline-offset-4 transition-colors hover:text-brass-light hover:underline"
            >
              Privacy &amp; Cookie Policy
            </Link>
            <CookiePreferences className="underline-offset-4 transition-colors hover:text-brass-light hover:underline focus:outline-none focus-visible:text-brass-light" />
          </div>
        </div>
      </Container>
    </footer>
  );
}
