"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useConsent } from "@/components/analytics/consent";
import { ENQUIRY_ANCHOR, solutionFromParams } from "@/config/funnel-config";
import { sanitizeAttribution, type Attribution } from "@/lib/funnel-attribution";
import { trackCustom, trackViewContent } from "@/lib/meta-pixel";

export type FunnelValues = {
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
};

export const EMPTY_VALUES: FunnelValues = {
  solution: "",
  capacity: "",
  capacityUnknown: false,
  location: "",
  timeline: "",
  requirements: "",
  name: "",
  email: "",
  phone: "",
  consent: false,
};

type FunnelContextValue = {
  values: FunnelValues;
  setValue: <K extends keyof FunnelValues>(key: K, val: FunnelValues[K]) => void;
  step: number;
  setStep: (s: number) => void;
  /** Choose a solution (from a card) and bring the visitor to the form. */
  selectSolution: (value: string) => void;
  /** Smooth-scroll to the enquiry form without touching entered data. */
  goToEnquiry: () => void;
  /** Attribution for submission, re-sanitised against current consent. */
  getAttribution: () => Attribution;
  /** Call on the first genuine form interaction (fires FormStart once). */
  markFormStart: () => void;
};

const FunnelContext = createContext<FunnelContextValue | null>(null);

export function useFunnel(): FunnelContextValue {
  const ctx = useContext(FunnelContext);
  if (!ctx) throw new Error("useFunnel must be used within <FunnelProvider>");
  return ctx;
}

/**
 * Offset for landing on the form. On phones the header hides while scrolling
 * down, so a downward jump lands flush; an upward jump (header reappears)
 * clears the full header height. md+ header is always visible.
 */
function enquiryOffset(el: HTMLElement): number {
  const header = document.querySelector("header")?.getBoundingClientRect().height ?? 64;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  if (!mobile) return header;
  return el.getBoundingClientRect().top > 0 ? 0 : header;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export function FunnelProvider({ children }: { children: ReactNode }) {
  const { consent, ready } = useConsent();
  const [values, setValues] = useState<FunnelValues>(EMPTY_VALUES);
  const [step, setStep] = useState(0);

  // Landing context captured once (URL is read client-side; nothing personal).
  const landing = useRef<{
    search: string;
    path: string;
    referrer: string;
    host: string;
  } | null>(null);

  useEffect(() => {
    landing.current = {
      search: window.location.search,
      path: window.location.pathname,
      referrer: document.referrer,
      host: window.location.hostname,
    };
    // Validated product preselection from campaign URLs (?tank= / ?solution=).
    const pre = solutionFromParams(new URLSearchParams(window.location.search));
    if (pre) setValues((v) => (v.solution ? v : { ...v, solution: pre }));
  }, []);

  // ViewContent — once per funnel visit, only after consent is granted.
  const viewFired = useRef(false);
  useEffect(() => {
    if (!ready || consent !== "granted" || viewFired.current) return;
    viewFired.current = true;
    trackViewContent("PIPECO Get a Quote");
  }, [ready, consent]);

  const formStarted = useRef(false);
  const markFormStart = useCallback(() => {
    if (formStarted.current) return;
    formStarted.current = true;
    if (consent === "granted") trackCustom("FormStart");
  }, [consent]);

  const setValue = useCallback(
    <K extends keyof FunnelValues>(key: K, val: FunnelValues[K]) => {
      setValues((v) => ({ ...v, [key]: val }));
    },
    []
  );

  const goToEnquiry = useCallback(() => {
    const el = document.getElementById(ENQUIRY_ANCHOR);
    if (!el) return;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - enquiryOffset(el),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    // Move focus to the form heading for keyboard / screen-reader users.
    const heading = el.querySelector<HTMLElement>("[data-enquiry-focus]");
    heading?.focus({ preventScroll: true });
  }, []);

  const selectSolution = useCallback(
    (value: string) => {
      setValues((v) => ({ ...v, solution: value }));
      setStep(0);
      goToEnquiry();
    },
    [goToEnquiry]
  );

  const getAttribution = useCallback((): Attribution => {
    const l = landing.current;
    if (!l) return {};
    return sanitizeAttribution(
      {
        params: new URLSearchParams(l.search),
        landingPath: l.path,
        referrer: l.referrer,
        ownHost: l.host,
      },
      consent === "granted"
    );
  }, [consent]);

  const value = useMemo<FunnelContextValue>(
    () => ({
      values,
      setValue,
      step,
      setStep,
      selectSolution,
      goToEnquiry,
      getAttribution,
      markFormStart,
    }),
    [values, setValue, step, selectSolution, goToEnquiry, getAttribution, markFormStart]
  );

  return <FunnelContext.Provider value={value}>{children}</FunnelContext.Provider>;
}

/** Button that scrolls to the enquiry form (keeps all entered data). */
export function EnquiryLink({
  children,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  // Works inside or outside the provider (e.g. in the layout's header).
  const ctx = useContext(FunnelContext);
  const goToEnquiry =
    ctx?.goToEnquiry ??
    (() => {
      const el = document.getElementById(ENQUIRY_ANCHOR);
      if (!el) return;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - enquiryOffset(el),
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
  return (
    <a
      href={`#${ENQUIRY_ANCHOR}`}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.preventDefault();
        goToEnquiry();
      }}
      className={className}
    >
      {children}
    </a>
  );
}
