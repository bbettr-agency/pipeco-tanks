"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { FUNNEL_PATH } from "@/config/funnel-config";

/**
 * Hides the full-site chrome (header / footer) on the paid-ads funnel, which
 * renders its own minimal header and footer. Every other route is unchanged.
 * Resolved during SSR, so there is no flash of the site navigation.
 */
export default function HideOnFunnel({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === FUNNEL_PATH || pathname?.startsWith(`${FUNNEL_PATH}/`)) {
    return null;
  }
  return <>{children}</>;
}
