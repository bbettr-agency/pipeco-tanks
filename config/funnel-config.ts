/**
 * Paid-advertising funnel (/get-a-quote) — content + options.
 *
 * Every claim here is drawn from approved site copy (homepage-config,
 * products-config, industries-config, the turnkey solution page and the shared
 * product FAQs). No invented statistics, certifications, client names,
 * locations, capacities, response times or guarantees.
 *
 * Product-specific campaign variants can later be introduced by adding a
 * variant entry (hero copy + default solution) without rebuilding the funnel.
 */
import { siteConfig } from "./site-config";

/** Pre-sized static WebP set in /public/images/funnel (see FunnelImage). */
export type FunnelImg = { name: string; widths: number[] };

export const FUNNEL_PATH = "/get-a-quote";
export const FUNNEL_THANK_YOU_PATH = "/get-a-quote/thank-you";
/** In-page anchor of the enquiry form — every CTA leads here. */
export const ENQUIRY_ANCHOR = "enquiry";

/* ── Solutions (cards + form step 1) ─────────────────────────────────────────
   `value` is the funnel's own option id. `tankType` / `solution` map it onto
   the EXISTING quote-config identifiers so the CRM receives the same values the
   website already sends. URL preselection (?tank= or ?solution=) accepts the
   existing identifiers only. */
export type FunnelSolution = {
  value: string;
  label: string;
  shortLabel: string;
  description: string;
  /** One-line summary for the compact mobile rows (condensed approved copy). */
  mobileNote: string;
  /** Null = accurate text-led treatment (no misleading photograph). */
  image: FunnelImg | null;
  alt: string;
  /** Existing quote-config tank type. */
  tankType: string;
  /** Existing quote-config solution (project context), if any. */
  solution: string;
};

export const funnelSolutions: FunnelSolution[] = [
  {
    value: "grp",
    mobileNote: "Lightweight, corrosion-free, potable-water ready.",
    label: "GRP Sectional Water Tanks",
    shortLabel: "GRP tanks",
    description:
      "Lightweight, corrosion-free panel tanks – hygienic for potable water and suited to rooftop and restricted-access sites.",
    image: { name: "card-grp", widths: [640, 960] },
    alt: "Pipeco GRP sectional water tank",
    tankType: "grp",
    solution: "",
  },
  {
    value: "pressed-steel",
    mobileNote: "Robust panel tanks for large bulk storage.",
    label: "Pressed Steel Sectional Tanks",
    shortLabel: "Pressed steel tanks",
    description:
      "Strong, robust panel tanks built for large-volume bulk storage – municipal, mining, industrial and fire-water duty.",
    image: { name: "card-pressed-steel", widths: [640, 960] },
    alt: "Pipeco pressed steel sectional water tank on a concrete plinth",
    tankType: "pressed-steel",
    solution: "",
  },
  {
    value: "stainless",
    mobileNote: "Hygienic and corrosion-resistant for demanding duty.",
    label: "Stainless Steel Sectional Tanks",
    shortLabel: "Stainless steel tanks",
    description:
      "Highly corrosion-resistant, hygienic tanks for potable, food-grade and demanding industrial duties.",
    // Text-led on purpose: the only stainless photo on file shows a galvanised
    // "HYDRANT" tank, which must not represent the stainless range. Swap in a
    // genuine stainless photograph here once PIPECO supplies one.
    image: null,
    alt: "",
    tankType: "stainless",
    solution: "",
  },
  {
    value: "turnkey",
    mobileNote: "Foundations, steel stands, supply and installation.",
    label: "Turnkey Installations",
    shortLabel: "Turnkey installation",
    description:
      "Civil foundations, elevated steel stands, tank supply and on-site installation – handled by one accountable team.",
    image: { name: "card-turnkey", widths: [640, 960] },
    alt: "Site preparation and civil foundation works for a Pipeco installation",
    tankType: "not-sure",
    solution: "turnkey-installations",
  },
  {
    value: "not-sure",
    mobileNote: "We’ll help you choose and size the right tank.",
    label: "I’m not sure – I need assistance",
    shortLabel: "Not sure – need advice",
    description:
      "Tell us about the site and what the water is for. Our team will help you choose the right tank.",
    image: null,
    alt: "",
    tankType: "not-sure",
    solution: "",
  },
];

export const funnelSolutionValues = funnelSolutions.map((s) => s.value);

export function funnelSolution(value: string): FunnelSolution | undefined {
  return funnelSolutions.find((s) => s.value === value);
}

/** Resolve a validated campaign URL parameter (existing identifiers only). */
export function solutionFromParams(params: URLSearchParams): string {
  const solution = params.get("solution");
  if (solution === "turnkey-installations") return "turnkey";
  const tank = params.get("tank");
  if (tank && ["grp", "pressed-steel", "stainless", "not-sure"].includes(tank)) {
    return tank;
  }
  return "";
}

/* ── Form options ─────────────────────────────────────────────────────────── */
export const timelines = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-3-months", label: "Within 1–3 months" },
  { value: "3-6-months", label: "Within 3–6 months" },
  { value: "planning", label: "Planning or budgeting" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const timelineValues = timelines.map((t) => t.value) as string[];

export function timelineLabel(value: string): string {
  return timelines.find((t) => t.value === value)?.label ?? "";
}

/* ── Section copy ─────────────────────────────────────────────────────────── */
export const funnelHero = {
  eyebrow: "Sectional water storage solutions",
  headline: "Sectional water tanks.",
  headlineAccent: "Engineered for your project.",
  body: "GRP, pressed steel and stainless steel sectional water tanks – supplied and installed across South Africa with complete turnkey solutions.",
  /** Mobile: one line, so the tank photo and CTA lead. */
  mobileBody: "GRP, pressed steel and stainless steel – supplied and installed across South Africa.",
  cta: "Request a Project Quote",
  /** Genuine Pipeco GRP sectional tank on its concrete plinth. */
  image: { name: "hero-grp-tank", widths: [828, 1600] } as FunnelImg,
  /** Native-resolution portrait crop so the tank reads clearly on phones. */
  imageMobile: "/images/funnel/hero-grp-tank-mobile.webp",
  imageAlt: "Pipeco GRP sectional water tank on a concrete plinth",
};

export const trustPillars = [
  {
    title: "International manufacturing",
    body: "Sectional tanks manufactured in Malaysia and supplied for projects across South Africa.",
  },
  {
    title: "South African supply & installation",
    body: "Delivered, assembled and commissioned on site by our South African teams.",
  },
  {
    title: "Three tank technologies",
    body: "GRP, pressed steel and stainless steel sectional water storage.",
  },
  {
    title: "Turnkey delivery",
    body: "Civil foundations, elevated steel stands and installation from one team.",
  },
] as const;

export const funnelIndustries = [
  {
    name: "Mining",
    short: "Process & potable water, refuge chambers",
    note: "Bulk process and potable water, plus specialised underground refuge chambers for active sites.",
  },
  {
    name: "Commercial & industrial",
    short: "Process, cooling & wash-down water",
    note: "Process, cooling, wash-down and potable storage for plants, factories and developments.",
  },
  {
    name: "Infrastructure & municipal",
    short: "Reservoirs & bulk water schemes",
    note: "Reservoirs and bulk storage for water schemes, towns and public infrastructure.",
  },
  {
    name: "Fire-water storage",
    short: "Dedicated fire-reserve tanks",
    note: "Dedicated fire-reserve tanks, sized to your fire design.",
  },
  {
    name: "Agriculture",
    short: "Irrigation & livestock water",
    note: "Irrigation reserves and livestock water storage.",
  },
] as const;

/** Neutral captions only — what the photograph shows, nothing more. */
export const funnelProjects: { img: FunnelImg; alt: string; caption: string }[] = [
  {
    img: { name: "project-grp-installation", widths: [828, 1600] },
    alt: "Large Pipeco GRP sectional water tank installation",
    caption: "GRP sectional tank installation",
  },
  {
    img: { name: "project-crane-elevated", widths: [640, 900] },
    alt: "Sectional water tank lifted onto an elevated steel tower by crane",
    caption: "Crane-assisted elevated installation",
  },
  {
    img: { name: "project-pressed-steel", widths: [640, 960] },
    alt: "Pipeco pressed steel sectional water tanks on concrete plinths",
    caption: "Pressed steel tank installation",
  },
  {
    img: { name: "project-tank-base", widths: [640, 960] },
    alt: "Sectional tank base panels assembled on a concrete plinth",
    caption: "Tank base assembly",
  },
  {
    img: { name: "project-foundations", widths: [640, 960] },
    alt: "Concrete civil foundation works for a sectional water tank",
    caption: "Civil foundation works",
  },
];

export const funnelWhy = [
  {
    title: "Project-specific storage",
    body: "Modular tanks, configured to your capacity and site footprint.",
  },
  {
    title: "Three tank technologies",
    body: "GRP, pressed steel or stainless steel – matched to the duty.",
  },
  {
    title: "Turnkey supply & installation",
    body: "Foundations, steel stands, supply and install from one team.",
  },
  {
    title: "Dedicated project assistance",
    body: "Not sure what you need? We help you choose and size it.",
  },
] as const;

export const funnelProcess = [
  {
    title: "Tell us about your project",
    body: "Share your requirements, installation location and estimated storage capacity.",
  },
  {
    title: "Discuss your requirements",
    body: "The PIPECO team reviews your enquiry and discusses suitable solutions with you.",
  },
  {
    title: "Receive a tailored quotation",
    body: "A quotation is prepared based on your project requirements.",
  },
  {
    title: "Project delivery",
    body: "Supply and installation arrangements are confirmed with you.",
  },
] as const;

/** Reused / lightly adapted from the approved site FAQs. */
export const funnelFaqs = [
  {
    q: "What types of sectional water tanks do you supply?",
    a: "Pipeco supplies three sectional tank ranges: GRP (glass-reinforced plastic), pressed steel and pressed stainless steel. Each suits different duties – our team will recommend the right one for your project.",
  },
  {
    q: "Do you offer installation services?",
    a: "Yes. Pipeco supplies and installs as a complete turnkey solution – including civil foundations and elevated steel stands where needed – then assembles, seals and commissions the tank on site.",
  },
  {
    q: "Can you help me select the correct tank?",
    a: "Yes. Choose “I’m not sure” in the enquiry form and tell us about your site and what the water is for. Our team will advise on the right tank type and size.",
  },
  {
    q: "What information is required for a quotation?",
    a: "The installation location, the type of tank if you know it, an approximate capacity if known, and anything else about the site or timing. Sectional tanks are configured per project, so Pipeco confirms the exact size for your site.",
  },
  {
    q: "Do you supply projects across South Africa?",
    a: "Yes. Pipeco tanks are manufactured in Malaysia and supplied and installed for projects across South Africa by our local teams.",
  },
  {
    q: "Can you assist with custom project requirements?",
    a: "Sectional tanks are modular, so capacity and footprint are configured per project. Elevated steel stands and civil foundations are designed and built for your site.",
  },
] as const;

export const funnelContact = {
  phone: siteConfig.phone,
  phoneDisplay: siteConfig.phoneDisplay,
  email: siteConfig.email,
};
