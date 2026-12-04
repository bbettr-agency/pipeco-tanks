"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";

import { FIELD_LIMITS, HONEYPOT_FIELD } from "@/config/quote-config";
import {
  FUNNEL_PATH,
  FUNNEL_THANK_YOU_PATH,
  funnelSolution,
  funnelSolutions,
  funnelSolutionValues,
  timelineLabel,
  timelines,
  timelineValues,
} from "@/config/funnel-config";
import { submitFunnelEnquiry, FUNNEL_MOCK, IS_VERCEL_PREVIEW } from "@/lib/funnel-submit";
import { cn } from "@/utils/cn";
import { useFunnel, type FunnelValues } from "./funnel-context";

type FieldKey = "solution" | "location" | "timeline" | "name" | "email" | "phone" | "consent";
type Errors = Partial<Record<FieldKey, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{7,}$/;

const STEPS: { title: string; short: string; lead: string; fields: FieldKey[] }[] = [
  {
    title: "Your solution",
    short: "Solution",
    lead: "Choose what you have in mind – or tell us you’re not sure.",
    fields: ["solution"],
  },
  {
    title: "Your project",
    short: "Project",
    lead: "Where the tank is going and when you need it.",
    fields: ["location", "timeline"],
  },
  {
    title: "Your contact details",
    short: "Contact",
    lead: "So the Pipeco team can discuss your project with you.",
    fields: ["name", "email", "phone", "consent"],
  },
];
const LAST = STEPS.length - 1;

function fieldError(key: FieldKey, v: FunnelValues): string | undefined {
  switch (key) {
    case "solution":
      return funnelSolutionValues.includes(v.solution) ? undefined : "Please choose a solution – or “not sure”.";
    case "location":
      return v.location.trim() ? undefined : "Please enter the installation location.";
    case "timeline":
      return timelineValues.includes(v.timeline) ? undefined : "Please choose a timeline.";
    case "name":
      return v.name.trim() ? undefined : "Please enter your full name.";
    case "email":
      return EMAIL_RE.test(v.email.trim()) ? undefined : "Please enter a valid email address.";
    case "phone":
      return PHONE_RE.test(v.phone.trim()) ? undefined : "Please enter a valid contact number.";
    case "consent":
      return v.consent ? undefined : "Please confirm we may contact you about this enquiry.";
  }
}

function collect(keys: readonly FieldKey[], v: FunnelValues): Errors {
  const e: Errors = {};
  for (const k of keys) {
    const m = fieldError(k, v);
    if (m) e[k] = m;
  }
  return e;
}

const stepOf = (k: FieldKey) => STEPS.findIndex((s) => s.fields.includes(k));

/** 16px text (no iOS zoom), 52px tall, full width. */
const inputCls = (err: boolean) =>
  cn(
    "block min-h-[52px] w-full rounded-[10px] border bg-white px-4 py-3 font-body text-base text-ink placeholder:text-graphite/45 transition-colors focus:outline-none focus-visible:border-brass focus-visible:ring-2 focus-visible:ring-brass/60 disabled:bg-shell/60 disabled:text-graphite/50",
    err ? "border-red-500" : "border-forest-base/20"
  );

/** Bottom edge of the header as currently visible (0 when slid away) + gap. */
function headerOffset() {
  return Math.max(0, document.querySelector("header")?.getBoundingClientRect().bottom ?? 64) + 12;
}

export default function FunnelForm() {
  const router = useRouter();
  const { values, setValue, step, setStep, getAttribution, markFormStart } = useFunnel();
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prevStep = useRef(step);
  const uid = useId();
  const fid = (k: string) => `${uid}-${k}`;

  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  // On step change: announce via the step heading (no keyboard pop-up on
  // phones) and bring the card top into view if it has scrolled away.
  useEffect(() => {
    if (prevStep.current === step) return;
    prevStep.current = step;
    const form = formRef.current;
    if (!form) return;
    const top = form.getBoundingClientRect().top;
    if (top < headerOffset() - 12) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - headerOffset(), behavior: reduce ? "auto" : "smooth" });
    }
    if (form.contains(document.activeElement) || document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  function set<K extends keyof FunnelValues>(key: K, val: FunnelValues[K]) {
    setValue(key, val);
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
    if (status === "error") {
      setServerError(null);
      setStatus("idle");
    }
  }

  function focusFirstError() {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
  }

  function goTo(target: number) {
    if (status === "submitting") return;
    setErrors({});
    setServerError(null);
    setStep(Math.max(0, Math.min(LAST, target)));
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (status === "submitting" || status === "success") return; // no double submits

    if (step < LAST) {
      const e = collect(STEPS[step].fields, values);
      setErrors(e);
      if (Object.keys(e).length) {
        requestAnimationFrame(focusFirstError);
        return;
      }
      setStep(step + 1);
      return;
    }

    const all = collect(STEPS.flatMap((s) => s.fields), values);
    setErrors(all);
    if (Object.keys(all).length) {
      setStep(stepOf(Object.keys(all)[0] as FieldKey));
      requestAnimationFrame(focusFirstError);
      return;
    }

    setServerError(null);
    setStatus("submitting");

    const sol = funnelSolution(values.solution)!;
    const honeypot =
      (formRef.current?.elements.namedItem(HONEYPOT_FIELD) as HTMLInputElement | null)?.value ?? "";

    const result = await submitFunnelEnquiry({
      formVariant: "funnel",
      funnelSolution: sol.value,
      tankType: sol.tankType,
      solution: sol.solution,
      capacity: values.capacityUnknown ? "" : values.capacity.trim(),
      capacityUnknown: values.capacityUnknown,
      location: values.location.trim(),
      timeline: values.timeline,
      requirements: values.requirements.trim(),
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      consent: values.consent,
      attribution: getAttribution(),
      [HONEYPOT_FIELD]: honeypot,
    });

    if (result.ok) {
      // One-time, non-PII conversion signal for the funnel thank-you page.
      try {
        sessionStorage.setItem(
          "pipeco_lead",
          JSON.stringify({ enquiry_id: result.enquiryId, tank_type: sol.tankType, form_source: FUNNEL_PATH })
        );
      } catch {
        /* storage unavailable — navigation still proceeds */
      }
      setStatus("success");
      router.push(FUNNEL_THANK_YOU_PATH);
      return;
    }

    // Failure: everything entered is kept; the visitor can fix and retry.
    if (result.fields?.length) {
      const known = new Set<string>(STEPS.flatMap((s) => s.fields));
      const fe: Errors = {};
      let earliest = LAST;
      for (const f of result.fields) {
        if (known.has(f)) {
          fe[f as FieldKey] = "Please check this field.";
          earliest = Math.min(earliest, stepOf(f as FieldKey));
        }
      }
      if (Object.keys(fe).length) {
        setErrors(fe);
        setStep(earliest);
      }
    }
    setServerError(result.error);
    setStatus("error");
  }

  if (status === "success") {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-center rounded-[20px] bg-white px-6 py-12 text-center shadow-plate">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-base text-white">
          <Check className="h-6 w-6" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-forest-base">Enquiry received.</h3>
        <p className="mt-3 flex items-center gap-2 font-body leading-7 text-ink/70">
          <Loader2 className="h-4 w-4 animate-spin" />
          Taking you to your confirmation…
        </p>
        <a href={FUNNEL_THANK_YOU_PATH} className="mt-5 font-body text-sm font-semibold text-forest-base underline-offset-4 hover:underline">
          Continue
        </a>
      </div>
    );
  }

  const describe = (k: FieldKey) => (errors[k] ? `${fid(k)}-error` : undefined);
  const selected = funnelSolution(values.solution);
  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onFocusCapture={markFormStart}
      noValidate
      aria-labelledby={fid("title")}
      aria-describedby={serverError ? fid("form-error") : undefined}
      className="relative overflow-hidden rounded-[20px] bg-white text-ink shadow-plate"
    >
      {/* Animated progress bar along the card's top edge */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-forest-base/10">
        <div
          className="h-full bg-brass transition-[width] duration-500 ease-house motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="px-5 pb-6 pt-7 sm:px-8 sm:pb-8 sm:pt-9 lg:px-10">
        {(FUNNEL_MOCK || IS_VERCEL_PREVIEW) && (
          <p className="mb-6 rounded-[10px] border border-dashed border-brass/60 bg-brass/[0.07] px-3 py-2 font-body text-xs leading-5 text-ink/70">
            <strong>Preview – test submissions only.</strong> Nothing is sent to GHL, email, webhooks or Meta.
            {FUNNEL_MOCK && <> Add <code>?mock=fail</code> to test a failed submission.</>}
          </p>
        )}

        {/* Honeypot — hidden from people and assistive tech. */}
        <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label htmlFor={fid(HONEYPOT_FIELD)}>Company website</label>
          <input id={fid(HONEYPOT_FIELD)} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Step indicator — numbered circles, connecting lines, checkmarks */}
        <nav aria-label="Enquiry steps">
          <ol className="mx-auto flex max-w-md items-start">
            {STEPS.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <li key={s.title} className={cn("flex items-start", i < LAST && "flex-1")}>
                  <div className="flex w-16 flex-col items-center sm:w-28">
                    {done ? (
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-label={`Step ${i + 1}, ${s.title} – completed. Go back to edit.`}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-base text-white transition-colors hover:bg-forest-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2"
                      >
                        <Check className="h-5 w-5" strokeWidth={2.5} />
                      </button>
                    ) : (
                      <span
                        aria-current={active ? "step" : undefined}
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-full font-display text-[15px] font-bold tabular-nums transition-colors duration-300",
                          active
                            ? "bg-brass text-ink ring-4 ring-brass/20"
                            : "border-2 border-forest-base/15 bg-white text-graphite/70"
                        )}
                      >
                        <span className="sr-only">Step </span>
                        {i + 1}
                        {!active && <span className="sr-only"> (upcoming)</span>}
                      </span>
                    )}
                    <span
                      className={cn(
                        "mt-2 text-center font-body text-xs font-semibold leading-4 sm:text-[13px]",
                        active ? "text-forest-base" : done ? "text-forest-muted" : "text-graphite/60"
                      )}
                    >
                      <span className="sm:hidden">{s.short}</span>
                      <span className="hidden sm:inline">{s.title}</span>
                    </span>
                  </div>
                  {i < LAST && (
                    <div aria-hidden className="mt-[21px] h-0.5 flex-1 overflow-hidden rounded-full bg-forest-base/15">
                      <div
                        className="h-full bg-forest-base transition-[width] duration-500 ease-house motion-reduce:transition-none"
                        style={{ width: done ? "100%" : "0%" }}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div key={step} className="mt-8 animate-stepIn motion-reduce:animate-none">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-brass-dark">
            Step {step + 1} of {STEPS.length}
          </p>
          <h3
            id={fid("title")}
            ref={headingRef}
            tabIndex={-1}
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-forest-base focus:outline-none"
          >
            {STEPS[step].title}
          </h3>
          <p className="mt-1 font-body text-[15px] leading-6 text-graphite">{STEPS[step].lead}</p>

          <div className="mt-6">
            {/* Step 1 — Your solution */}
            {step === 0 && (
              <div className="space-y-7">
                <fieldset aria-describedby={describe("solution")}>
                  <legend className="sr-only">What do you need?</legend>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {funnelSolutions.map((s) => {
                      const on = values.solution === s.value;
                      return (
                        <label
                          key={s.value}
                          className={cn(
                            "flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[12px] border-2 px-4 py-3 font-body text-base transition-colors duration-200 focus-within:ring-2 focus-within:ring-brass/60",
                            s.value === "not-sure" && "sm:col-span-2",
                            on
                              ? "border-forest-base bg-forest-base/[0.05] text-forest-base"
                              : errors.solution
                                ? "border-red-400 hover:border-forest-base/40"
                                : "border-forest-base/15 hover:border-forest-base/35"
                          )}
                        >
                          <input
                            type="radio"
                            name="funnelSolution"
                            value={s.value}
                            checked={on}
                            onChange={() => set("solution", s.value)}
                            data-invalid={errors.solution ? "true" : undefined}
                            className="sr-only"
                          />
                          <span
                            aria-hidden
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                              on ? "border-forest-base bg-forest-base text-white" : "border-forest-base/30"
                            )}
                          >
                            {on && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <span className={cn(on && "font-semibold")}>{s.shortLabel}</span>
                        </label>
                      );
                    })}
                  </div>
                  <ErrorText id={`${fid("solution")}-error`} msg={errors.solution} />
                </fieldset>

                <div>
                  <Label htmlFor={fid("capacity")} optional>
                    Approximate capacity (litres)
                  </Label>
                  <p className="mt-0.5 font-body text-sm leading-5 text-graphite">
                    If you know it – we can help you size the tank.
                  </p>
                  <input
                    id={fid("capacity")}
                    name="capacity"
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 50 000"
                    maxLength={FIELD_LIMITS.capacity}
                    value={values.capacityUnknown ? "" : values.capacity}
                    disabled={values.capacityUnknown}
                    onChange={(e) => set("capacity", e.target.value)}
                    className={cn(inputCls(false), "mt-2.5")}
                  />
                  <label className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-3 font-body text-[15px] text-ink/75">
                    <input
                      type="checkbox"
                      checked={values.capacityUnknown}
                      onChange={(e) => set("capacityUnknown", e.target.checked)}
                      className="h-5 w-5 accent-forest-base"
                    />
                    I’m not sure of the capacity yet
                  </label>
                </div>
              </div>
            )}

            {/* Step 2 — Your project */}
            {step === 1 && (
              <div className="space-y-7">
                {selected && <Summary text={selected.shortLabel} onEdit={() => goTo(0)} />}
                <div>
                  <Label htmlFor={fid("location")}>Installation location</Label>
                  <input
                    id={fid("location")}
                    name="location"
                    type="text"
                    autoComplete="address-level2"
                    enterKeyHint="next"
                    placeholder="Town / city / province"
                    maxLength={FIELD_LIMITS.location}
                    value={values.location}
                    onChange={(e) => set("location", e.target.value)}
                    onKeyDown={(e) => {
                      // Keyboard "Next"/Enter moves on to the timeline choice
                      // instead of submitting the step half-complete.
                      if (e.key === "Enter") {
                        e.preventDefault();
                        formRef.current
                          ?.querySelector<HTMLInputElement>('input[name="timeline"]:checked, input[name="timeline"]')
                          ?.focus();
                      }
                    }}
                    aria-invalid={!!errors.location}
                    aria-describedby={describe("location")}
                    className={cn(inputCls(!!errors.location), "mt-2.5")}
                  />
                  <ErrorText id={`${fid("location")}-error`} msg={errors.location} />
                </div>

                <fieldset aria-describedby={describe("timeline")}>
                  <legend className="font-body text-base font-semibold text-forest-base">Project timeline</legend>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
                    {timelines.map((t) => {
                      const on = values.timeline === t.value;
                      return (
                        <label
                          key={t.value}
                          className={cn(
                            "relative flex min-h-[48px] cursor-pointer items-center rounded-[12px] border-2 px-4 py-2.5 font-body text-[15px] transition-colors duration-200 focus-within:ring-2 focus-within:ring-brass/60",
                            on
                              ? "border-forest-base bg-forest-base text-white"
                              : errors.timeline
                                ? "border-red-400 hover:border-forest-base/40"
                                : "border-forest-base/15 hover:border-forest-base/35"
                          )}
                        >
                          <input
                            type="radio"
                            name="timeline"
                            value={t.value}
                            checked={on}
                            onChange={() => set("timeline", t.value)}
                            data-invalid={errors.timeline ? "true" : undefined}
                            className="sr-only"
                          />
                          {t.label}
                        </label>
                      );
                    })}
                  </div>
                  <ErrorText id={`${fid("timeline")}-error`} msg={errors.timeline} />
                </fieldset>

                <div>
                  <Label htmlFor={fid("requirements")} optional>
                    Additional project requirements
                  </Label>
                  <p className="mt-0.5 font-body text-sm leading-5 text-graphite">
                    Site conditions, what the water is for, elevated or ground-level.
                  </p>
                  <textarea
                    id={fid("requirements")}
                    name="requirements"
                    rows={4}
                    maxLength={FIELD_LIMITS.requirements}
                    value={values.requirements}
                    onChange={(e) => set("requirements", e.target.value)}
                    className={cn(inputCls(false), "mt-2.5 resize-y max-sm:h-[6.5rem]")}
                  />
                </div>
              </div>
            )}

            {/* Step 3 — Your contact details */}
            {step === 2 && (
              <div className="space-y-5">
                <Summary
                  text={[selected?.shortLabel, values.location.trim(), timelineLabel(values.timeline)]
                    .filter(Boolean)
                    .join(" · ")}
                  onEdit={() => goTo(1)}
                />
                <TextField
                  id={fid("name")}
                  label="Full name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={FIELD_LIMITS.name}
                  value={values.name}
                  onChange={(v) => set("name", v)}
                  error={errors.name}
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    id={fid("email")}
                    label="Email address"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    maxLength={FIELD_LIMITS.email}
                    value={values.email}
                    onChange={(v) => set("email", v)}
                    error={errors.email}
                  />
                  <TextField
                    id={fid("phone")}
                    label="Contact number"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={FIELD_LIMITS.phone}
                    value={values.phone}
                    onChange={(v) => set("phone", v)}
                    error={errors.phone}
                  />
                </div>

                <div className="pt-1">
                  <label htmlFor={fid("consent")} className="flex cursor-pointer items-start gap-3">
                    <input
                      id={fid("consent")}
                      name="consent"
                      type="checkbox"
                      checked={values.consent}
                      onChange={(e) => set("consent", e.target.checked)}
                      aria-invalid={!!errors.consent}
                      aria-describedby={describe("consent")}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-forest-base"
                    />
                    <span className="font-body text-[15px] leading-6 text-ink/75">
                      I agree to Pipeco contacting me about this enquiry and processing the details I’ve
                      provided, as described in the{" "}
                      <Link
                        href="/privacy-policy"
                        target="_blank"
                        className="font-medium text-forest-base underline underline-offset-4 hover:text-brass-dark"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  <ErrorText id={`${fid("consent")}-error`} msg={errors.consent} />
                </div>
              </div>
            )}
          </div>
        </div>

        {serverError && (
          <p
            id={fid("form-error")}
            role="alert"
            className="mt-6 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700"
          >
            {serverError}
          </p>
        )}

        <div className="mt-8">
          <button
            type="submit"
            disabled={status === "submitting"}
            aria-busy={status === "submitting"}
            className="group flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-brass px-7 py-3.5 font-display text-base font-semibold text-ink transition-colors duration-200 ease-house hover:bg-brass-dark hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                {step < LAST ? "Continue" : status === "error" ? "Try again" : "Request My Quote"}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-house group-hover:translate-x-1" />
              </>
            )}
          </button>
          {step > 0 && (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={status === "submitting"}
              className="mx-auto mt-2 flex min-h-[44px] items-center justify-center gap-2 px-3 font-body text-[15px] font-medium text-forest-muted transition-colors hover:text-forest-base focus:outline-none focus-visible:ring-2 focus-visible:ring-brass disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Go back
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function Label({ htmlFor, optional, children }: { htmlFor: string; optional?: boolean; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block font-body text-base font-semibold text-forest-base">
      {children}
      {optional && <span className="ml-1.5 text-sm font-normal text-graphite/70">(optional)</span>}
    </label>
  );
}

function ErrorText({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-2 font-body text-sm text-red-600">
      {msg}
    </p>
  );
}

function TextField({
  id,
  label,
  error,
  onChange,
  ...input
}: {
  id: string;
  label: string;
  error?: string;
  onChange: (v: string) => void;
  name: string;
  type: string;
  value: string;
  maxLength: number;
  autoComplete?: string;
  inputMode?: "email" | "tel" | "text";
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        {...input}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputCls(!!error), "mt-2.5")}
      />
      <ErrorText id={`${id}-error`} msg={error} />
    </div>
  );
}

function Summary({ text, onEdit }: { text: string; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[10px] bg-paper py-1 pl-4 pr-1">
      <p className="min-w-0 truncate font-body text-sm text-ink/75">{text}</p>
      <button
        type="button"
        onClick={onEdit}
        className="min-h-[44px] shrink-0 px-3 font-body text-sm font-semibold text-forest-muted underline-offset-4 hover:text-brass-dark hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
      >
        Edit
      </button>
    </div>
  );
}
