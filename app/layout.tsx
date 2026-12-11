import "./globals.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";

import { createMetadata } from "@/lib/metadata";
import { organizationSchema } from "@/lib/schema";
import { MotionProvider, NOSCRIPT_FALLBACK } from "@/engine/motion";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { ConsentProvider } from "@/components/analytics/consent";
import MetaPixel from "@/components/analytics/meta-pixel";
import HideOnFunnel from "@/components/layout/hide-on-funnel";

/*
 * Self-hosted fonts (SIL Open Font License — see app/fonts/OFL-*.txt).
 *
 * These are the exact latin variable-weight WOFF2 files Google Fonts serves for
 * the previous next/font/google config (Archivo v25, IBM Plex Sans v23), so the
 * typography, weights, CSS variables, display strategy and preloading are
 * unchanged. Self-hosting removes the build-time fetch from Google Fonts, whose
 * response format made `next/font/google` (Next 14.2) crash on Vercel builds.
 * Weight ranges match exactly what the site requested from Google.
 */
const display = localFont({
  src: "./fonts/archivo-latin-wght.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "500 800",
  style: "normal",
});

const body = localFont({
  src: "./fonts/ibm-plex-sans-latin-wght.woff2",
  variable: "--font-body",
  display: "swap",
  weight: "400 600",
  style: "normal",
});

export const metadata: Metadata = createMetadata();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#051F20" />
        <noscript>
          <style>{NOSCRIPT_FALLBACK}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema()),
          }}
        />
      </head>
      <body className="bg-white text-ink antialiased">
        <ConsentProvider>
          <MotionProvider>
            <HideOnFunnel>
              <SiteHeader />
            </HideOnFunnel>
            {children}
            <HideOnFunnel>
              <SiteFooter />
            </HideOnFunnel>
          </MotionProvider>
          <Suspense fallback={null}>
            <MetaPixel />
          </Suspense>
        </ConsentProvider>
      </body>
    </html>
  );
}
