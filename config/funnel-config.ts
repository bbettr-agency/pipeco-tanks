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
  image: string | null;
  alt: string;
  /** Existing quote-config tank type. */
  tankType: string;
  /** Existing quote-config solution (project context), if any. */
  solution: string;
};

export const funnelSolutions: FunnelSolution[] = [
  {
    value: "grp",
    label: "GRP Sectional Water Tanks",
    shortLabel: "GRP tanks",
    description:
      "Lightweight, corrosion-free panel tanks – hygienic for potable water and suited to rooftop and restricted-access sites.",
    image: "/images/products/grp-tanks/5fa7332b-245b-496c-9d83-b1d1a355d941.JPG",
    alt: "Pipeco GRP sectional water tank",
    tankType: "grp",
    solution: "",
  },
  {
    value: "pressed-steel",
    label: "Pressed Steel Sectional Tanks",
    shortLabel: "Pressed steel tanks",
    description:
      "Strong, robust panel tanks built for large-volume bulk storage – municipal, mining, industrial and fire-water duty.",
    image: "/images/products/pressed-steel-tanks/image1.png",
    alt: "Pipeco pressed steel sectional water tank on a concrete plinth",
    tankType: "pressed-steel",
    solution: "",
  },
  {
    value: "stainless",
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
    label: "Turnkey Installations",
    shortLabel: "Turnkey installation",
    description:
      "Civil foundations, elevated steel stands, tank supply and on-site installation – handled by one accountable team.",
    image: "/images/homepage/capabilities/turnkey-water-storage.jpeg",
    alt: "Site preparation and civil foundation works for a Pipeco installation",
    tankType: "not-sure",
    solution: "turnkey-installations",
  },
  {
    value: "not-sure",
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
  eyebrow: "Pipeco Tanks South Africa",
  headline: "Reliable water storage.",
  headlineAccent: "Engineered for your project.",
  body: "GRP, pressed steel and stainless steel sectional water tanks – supplied and installed as turnkey solutions for commercial, industrial, mining and infrastructure projects across South Africa.",
  cta: "Request a Project Quote",
  microcopy: "Speak directly with our team about your project requirements.",
  image: "/images/products/grp-tanks/grp-tank-plinth.jpeg",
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
    note: "Bulk process and potable water, plus specialised underground refuge chambers for active sites.",
  },
  {
    name: "Commercial & industrial",
    note: "Process, cooling, wash-down and potable storage for plants, factories and developments.",
  },
  {
    name: "Infrastructure & municipal",
    note: "Reservoirs and bulk storage for water schemes, towns and public infrastructure.",
  },
  {
    name: "Fire-water storage",
    note: "Dedicated fire-reserve tanks, sized to your fire design.",
  },
  {
    name: "Agriculture",
    note: "Irrigation reserves and livestock water storage.",
  },
] as const;

/** Neutral captions only — what the photograph shows, nothing more. */
export const funnelProjects = [
  {
    src: "/images/projects/completed-installations/installation-3.png",
    alt: "Large Pipeco GRP sectional water tank installation",
    caption: "GRP sectional tank installation",
  },
  {
    src: "/images/projects/completed-installations/install-elevated-crane.jpeg",
    alt: "Sectional water tank lifted onto an elevated steel tower by crane",
    caption: "Crane-assisted elevated installation",
  },
  {
    src: "/images/products/pressed-steel-tanks/image10.png",
    alt: "Pipeco pressed steel sectional water tanks on concrete plinths",
    caption: "Pressed steel tank installation",
  },
  {
    src: "/images/projects/completed-installations/install-tank-base.jpeg",
    alt: "Sectional tank base panels assembled on a concrete plinth",
    caption: "Tank base assembly",
  },
  {
    src: "/images/projects/completed-installations/install-foundations.jpeg",
    alt: "Concrete civil foundation works for a sectional water tank",
    caption: "Civil foundation works",
  },
] as const;

export const funnelWhy = [
  {
    title: "Project-specific storage",
    body: "Sectional tanks are modular, so capacity and footprint are configured for your site – not picked off a shelf.",
  },
  {
    title: "Multiple tank technologies",
    body: "GRP, pressed steel and stainless steel ranges, so the tank suits the water, the duty and the environment.",
  },
  {
    title: "Turnkey supply & installation",
    body: "Civil foundations, elevated steel stands, tank supply and installation – handled by one accountable team.",
  },
  {
    title: "Dedicated project assistance",
    body: "Not sure what you need? Our team helps you choose the right tank and size it for your project.",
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
