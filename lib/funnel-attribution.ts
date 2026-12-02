/**
 * Funnel campaign attribution — pure helpers, safe on client and server.
 *
 * - Only a fixed allowlist of parameters is read; each value is trimmed,
 *   control-stripped, restricted to a conservative character set and capped.
 * - Campaign parameters (utm_*, campaign/adset/ad ids) describe the AD, not the
 *   person, and are always kept. Advertising CLICK identifiers (fbclid, gclid,
 *   gbraid, wbraid) are only kept when tracking consent has been granted, so
 *   they never bypass the existing consent mechanism.
 * - The referrer is reduced to its hostname (no path / query, so no PII).
 * - The channel is DERIVED from the evidence, never taken from a client label,
 *   and a funnel enquiry is never assumed to be Meta paid traffic.
 *
 * The server must re-run `sanitizeAttribution` + `classifyChannel` on whatever
 * the client sends (Phase 4) rather than trusting it.
 */

export const CAMPAIGN_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "campaign_id",
  "adset_id",
  "ad_id",
] as const;

export const CLICK_ID_PARAMS = ["fbclid", "gclid", "gbraid", "wbraid"] as const;

type CampaignKey = (typeof CAMPAIGN_PARAMS)[number];
type ClickKey = (typeof CLICK_ID_PARAMS)[number];

export type Channel =
  | "meta_paid"
  | "google_paid"
  | "other_paid"
  | "organic_social"
  | "organic_search"
  | "referral"
  | "direct";

export type Attribution = Partial<Record<CampaignKey | ClickKey, string>> & {
  landing_page?: string;
  referrer_host?: string;
  channel?: Channel;
};

const MAX = 150;

function cleanParam(value: string | null | undefined): string {
  if (!value) return "";
  // eslint-disable-next-line no-control-regex
  const v = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, MAX);
  // Letters, digits and common campaign-naming punctuation only.
  return /^[\w\-.~:|+ %()[\]{}/]*$/.test(v) ? v : "";
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().slice(0, 100);
  } catch {
    return "";
  }
}

const PAID_MEDIUMS = ["cpc", "ppc", "paid", "paid_social", "paidsocial", "cpm", "display"];
const META_SOURCES = ["facebook", "fb", "instagram", "ig", "meta", "an", "messenger"];
const GOOGLE_SOURCES = ["google", "adwords", "youtube"];
const SEARCH_HOSTS = ["google.", "bing.", "yahoo.", "duckduckgo.", "ecosia."];
const SOCIAL_HOSTS = ["facebook.", "instagram.", "fb.", "linkedin.", "t.co", "x.com", "youtube."];

export function classifyChannel(a: Attribution, ownHost?: string): Channel {
  const source = (a.utm_source ?? "").toLowerCase();
  const medium = (a.utm_medium ?? "").toLowerCase();
  const paid = PAID_MEDIUMS.some((m) => medium.includes(m));

  if (a.fbclid && (paid || META_SOURCES.includes(source))) return "meta_paid";
  if (paid && META_SOURCES.includes(source)) return "meta_paid";
  if (a.gclid || a.gbraid || a.wbraid) return "google_paid";
  if (paid && GOOGLE_SOURCES.includes(source)) return "google_paid";
  if (paid) return "other_paid";

  const ref = a.referrer_host ?? "";
  if (ref && ref !== ownHost) {
    if (SEARCH_HOSTS.some((h) => ref.includes(h))) return "organic_search";
    if (SOCIAL_HOSTS.some((h) => ref.includes(h))) return "organic_social";
    return "referral";
  }
  // A bare fbclid (organic Facebook/Instagram link click) or utm-tagged social.
  if (a.fbclid || META_SOURCES.includes(source)) return "organic_social";
  if (source) return "referral";
  return "direct";
}

/**
 * Build the attribution record from the landing URL and referrer.
 * `consentGranted` decides whether click identifiers are retained.
 */
export function sanitizeAttribution(
  input: {
    params: URLSearchParams | Record<string, string | undefined>;
    landingPath?: string;
    referrer?: string;
    ownHost?: string;
  },
  consentGranted: boolean
): Attribution {
  const get = (k: string) =>
    input.params instanceof URLSearchParams
      ? input.params.get(k)
      : input.params[k];

  const out: Attribution = {};
  for (const k of CAMPAIGN_PARAMS) {
    const v = cleanParam(get(k));
    if (v) out[k] = v;
  }
  if (consentGranted) {
    for (const k of CLICK_ID_PARAMS) {
      const v = cleanParam(get(k));
      if (v) out[k] = v;
    }
  }

  const path = (input.landingPath ?? "").split("?")[0].split("#")[0];
  if (/^\/[\w\-/]*$/.test(path)) out.landing_page = path.slice(0, 100);

  const refHost = input.referrer ? hostOf(input.referrer) : "";
  if (refHost && refHost !== input.ownHost) out.referrer_host = refHost;

  out.channel = classifyChannel(
    // Classify with click ids even when not retained, so a Meta ad click is
    // still recognised as Meta paid traffic without storing the identifier.
    {
      ...out,
      fbclid: cleanParam(get("fbclid")) || undefined,
      gclid: cleanParam(get("gclid")) || undefined,
      gbraid: cleanParam(get("gbraid")) || undefined,
      wbraid: cleanParam(get("wbraid")) || undefined,
    },
    input.ownHost
  );
  return out;
}
