/**
 * Funnel enquiry submission — the single client-side integration point.
 *
 * LOCAL MOCK (development only): `next dev` never sends funnel enquiries
 * anywhere unless NEXT_PUBLIC_FUNNEL_LIVE=1 is explicitly set. A mock creates
 * no GHL record, sends no email, triggers no webhook and — because the Pixel
 * refuses non-production hosts — fires no Meta event. Production builds
 * (NODE_ENV=production) can never take the mock path; the condition is
 * compiled out.
 *
 * Append `?mock=fail` to the funnel URL in development to exercise the failure
 * path (entered data is kept; the visitor can retry).
 *
 * LIVE: posts to the existing /api/quote route. Server-side handling of the
 * funnel-only fields (timeline, attribution, source mapping) is the
 * Phase 4 integration step and must be completed before launch.
 */
import type { Attribution } from "./funnel-attribution";

export const FUNNEL_MOCK =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_FUNNEL_LIVE !== "1";

/**
 * True on Vercel Preview deployments (Vercel exposes NEXT_PUBLIC_VERCEL_ENV).
 * Display-only: the actual safety guard is server-side in /api/quote.
 */
export const IS_VERCEL_PREVIEW = process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";

export type FunnelPayload = {
  /** Server maps this to the "PIPECO Marketing Funnel" source (never trusted as a label). */
  formVariant: "funnel";
  funnelSolution: string;
  tankType: string;
  solution: string;
  capacity: string;
  capacityUnknown: boolean;
  location: string;
  timeline: string;
  requirements: string;
  name: string;
  email: string;
  phone: string;
  consent: boolean;
  attribution: Attribution;
  [honeypot: string]: unknown;
};

export type SubmitResult =
  | { ok: true; enquiryId: string }
  | { ok: false; error: string; fields?: string[] };

const GENERIC_ERROR =
  "We couldn’t send your enquiry just now. Please try again, or call / WhatsApp us.";

export async function submitFunnelEnquiry(
  payload: FunnelPayload
): Promise<SubmitResult> {
  if (FUNNEL_MOCK) {
    await new Promise((r) => setTimeout(r, 900));
    if (new URLSearchParams(window.location.search).get("mock") === "fail") {
      return { ok: false, error: `[Local mock] ${GENERIC_ERROR}` };
    }
    // eslint-disable-next-line no-console
    console.info("[funnel mock] Enquiry NOT sent (local mock):", {
      ...payload,
      name: "•••",
      email: "•••",
      phone: "•••",
    });
    return { ok: true, enquiryId: `mock-${crypto.randomUUID()}` };
  }

  try {
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.ok && typeof data.enquiryId === "string") {
      return { ok: true, enquiryId: data.enquiryId };
    }
    return {
      ok: false,
      error: typeof data?.error === "string" ? data.error : GENERIC_ERROR,
      fields: Array.isArray(data?.fields) ? data.fields : undefined,
    };
  } catch {
    return {
      ok: false,
      error:
        "We couldn’t reach the server. Please check your connection and try again, or call / WhatsApp us.",
    };
  }
}
