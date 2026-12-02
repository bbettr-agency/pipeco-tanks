"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2, Pencil } from "lucide-react";

import { Field, inputCls } from "@/components/funnel/quote-form";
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
import { submitFunnelEnquiry, FUNNEL_MOCK } from "@/lib/funnel-submit";
import { cn } from "@/utils/cn";
import { useFunnel, type FunnelValues } from "./funnel-context";

type FieldKey =
  | "solution"
  | "location"
  | "timeline"
  | "name"
  | "email"
  | "phone"
  | "consent";
type Errors = Partial<Record<FieldKey, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{7,}$/;

const STEPS: { title: string; fields: FieldKey[] }[] = [
  { title: "Your solution", fields: ["solution"] },
  { title: "Your project", fields: ["location", "timeline"] },
  { title: "Your contact details", fields: ["name", "email", "phone", "consent"] },
];
const LAST = STEPS.length - 1;

function fieldError(key: FieldKey, v: FunnelValues): string | undefined {
  switch (key) {
    case "solution":
      return funnelSolutionValues.includes(v.solution)
        ? undefined
        : "Please choose a solution – or “not sure”.";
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

export default function FunnelForm() {
  const router = useRouter();
  const { values, setValue, step, setStep, getAttribution, markFormStart } = useFunnel();
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevStep = useRef(step);
  const uid = useId();
  const fid = (k: string) => `${uid}-${k}`;

  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  // Move focus to the first control when the step changes (not on mount, and
  // not when a solution card resets to step 1 from outside the form).
  useEffect(() => {
    if (prevStep.current === step) return;
    prevStep.current = step;
    if (!formRef.current?.contains(document.activeElement)) return;
    panelRef.current
      ?.querySelector<HTMLElement>("input:not([type='hidden']):not([disabled]), textarea")
      ?.focus();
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
      company: values.company.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      consent: values.consent,
      attribution: getAttribution(),
      [HONEYPOT_FIELD]: honeypot,
    });

    if (result.ok) {
      // One-time, non-PII conversion signal for the funnel thank-you page —
      // same mechanism (and key) the website form uses.
      try {
        sessionStorage.setItem(
          "pipeco_lead",
          JSON.stringify({
            enquiry_id: result.enquiryId,
            tank_type: sol.tankType,
            form_source: FUNNEL_PATH,
          })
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
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center rounded-[4px] bg-white p-8 text-center shadow-plate md:p-12"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-base text-white">
          <Check className="h-6 w-6" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-forest-base">
          Enquiry received.
        </h3>
        <p className="mt-3 flex items-center gap-2 font-body leading-7 text-ink/70">
          <Loader2 className="h-4 w-4 animate-spin" />
          Taking you to your confirmation…
        </p>
        <a
          href={FUNNEL_THANK_YOU_PATH}
          className="mt-5 font-body text-sm font-semibold text-forest-base underline-offset-4 hover:text-brass-dark hover:underline"
        >
          Continue
        </a>
      </div>
    );
  }

  const describe = (k: FieldKey) => (errors[k] ? `${fid(k)}-error` : undefined);
  const selected = funnelSolution(values.solution);

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onFocusCapture={markFormStart}
      noValidate
      aria-labelledby={fid("title")}
      aria-describedby={serverError ? fid("form-error") : undefined}
      className="relative rounded-[4px] bg-white p-6 text-ink shadow-plate sm:p-8 md:p-10"
    >
      <h3 id={fid("title")} className="sr-only">
        Project enquiry form
      </h3>

      {FUNNEL_MOCK && (
        <p className="mb-6 rounded-[2px] border border-dashed border-brass/60 bg-brass/[0.07] px-3 py-2 font-body text-xs leading-5 text-ink/70">
          <strong>Local preview – mock submission.</strong> Nothing is sent to GHL, email,
          webhooks or Meta. Add <code>?mock=fail</code> to test a failed submission.
        </p>
      )}

      {/* Honeypot — hidden from people and assistive tech. */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={fid(HONEYPOT_FIELD)}>Company website</label>
        <input
          id={fid(HONEYPOT_FIELD)}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Progress */}
      <div>
        <ol className="grid grid-cols-3 gap-2" aria-label="Enquiry progress">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <div
                aria-hidden
                className={cn(
                  "h-1 rounded-full transition-colors duration-500 ease-house",
                  i <= step ? "bg-brass" : "bg-forest-base/12"
                )}
              />
              <p
                className={cn(
                  "mt-2.5 font-body text-xs font-semibold leading-4 sm:text-[13px]",
                  i === step ? "text-forest-base" : "text-graphite/60"
                )}
                aria-current={i === step ? "step" : undefined}
              >
                <span className="tabular-nums">{i + 1}.</span>{" "}
                <span className={cn(i !== step && "hidden sm:inline")}>{s.title}</span>
              </p>
            </li>
          ))}
        </ol>
        <p className="sr-only" aria-live="polite">
          Step {step + 1} of {STEPS.length}: {STEPS[step].title}
        </p>
      </div>

      <div ref={panelRef} key={step} className="mt-8 animate-stepIn motion-reduce:animate-none">
        {/* Step 1 — Your solution */}
        {step === 0 && (
          <div className="space-y-7">
            <fieldset aria-describedby={describe("solution")}>
              <legend className="font-body text-[15px] font-semibold text-forest-base">
                What do you need?
              </legend>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {funnelSolutions.map((s) => {
                  const on = values.solution === s.value;
                  return (
                    <label
                      key={s.value}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-[3px] border px-4 py-3.5 font-body text-[15px] transition-colors duration-200",
                        s.value === "not-sure" && "sm:col-span-2",
                        on
                          ? "border-forest-base bg-forest-base/[0.04] text-forest-base"
                          : errors.solution
                            ? "border-red-400 text-ink hover:border-forest-base/40"
                            : "border-forest-base/15 text-ink hover:border-forest-base/40"
                      )}
                    >
                      <input
                        type="radio"
                        name="funnelSolution"
                        value={s.value}
                        checked={on}
                        onChange={() => set("solution", s.value)}
                        data-invalid={errors.solution ? "true" : undefined}
                        className="h-4 w-4 shrink-0 accent-forest-base"
                      />
                      <span className={cn(on && "font-semibold")}>{s.shortLabel}</span>
                    </label>
                  );
                })}
              </div>
              {errors.solution && (
                <p id={`${fid("solution")}-error`} className="mt-2 font-body text-sm text-red-600">
                  {errors.solution}
                </p>
              )}
            </fieldset>

            <div>
              <Field
                id={fid("capacity")}
                label="Approximate capacity (litres)"
                optional
                hint="If you know it – we can help you size the tank."
              >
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
                  className={cn(inputCls(false), "disabled:bg-shell/60 disabled:text-graphite/50")}
                />
              </Field>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2.5 font-body text-sm text-ink/75">
                <input
                  type="checkbox"
                  checked={values.capacityUnknown}
                  onChange={(e) => set("capacityUnknown", e.target.checked)}
                  className="h-4 w-4 accent-forest-base"
                />
                I’m not sure of the capacity yet
              </label>
            </div>
          </div>
        )}

        {/* Step 2 — Your project */}
        {step === 1 && (
          <div className="space-y-7">
            {selected && <Summary onEdit={() => goTo(0)} text={selected.shortLabel} />}
            <Field id={fid("location")} label="Installation location" error={errors.location}>
              <input
                id={fid("location")}
                name="location"
                type="text"
                autoComplete="address-level2"
                placeholder="Town / city / province"
                maxLength={FIELD_LIMITS.location}
                value={values.location}
                onChange={(e) => set("location", e.target.value)}
                aria-invalid={!!errors.location}
                aria-describedby={describe("location")}
                className={inputCls(!!errors.location)}
              />
            </Field>

            <fieldset aria-describedby={describe("timeline")}>
              <legend className="font-body text-[15px] font-semibold text-forest-base">
                Project timeline
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {timelines.map((t) => {
                  const on = values.timeline === t.value;
                  return (
                    <label
                      key={t.value}
                      className={cn(
                        "relative cursor-pointer rounded-[2px] border px-3.5 py-2.5 font-body text-sm transition-colors duration-200 focus-within:ring-2 focus-within:ring-brass/70",
                        on
                          ? "border-forest-base bg-forest-base text-white"
                          : errors.timeline
                            ? "border-red-400 text-ink hover:border-forest-base/40"
                            : "border-forest-base/15 text-ink hover:border-forest-base/40"
                      )}
                    >
                      <input
                        type="radio"
                        name="timeline"
                        value={t.value}
                        checked={on}
                        onChange={() => set("timeline", t.value)}
                        data-invalid={errors.timeline ? "true" : undefined}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                      {t.label}
                    </label>
                  );
                })}
              </div>
              {errors.timeline && (
                <p id={`${fid("timeline")}-error`} className="mt-2 font-body text-sm text-red-600">
                  {errors.timeline}
                </p>
              )}
            </fieldset>

            <Field
              id={fid("requirements")}
              label="Additional project requirements"
              optional
              hint="Site conditions, what the water is for, elevated or ground-level – anything that helps us quote."
            >
              <textarea
                id={fid("requirements")}
                name="requirements"
                rows={4}
                maxLength={FIELD_LIMITS.requirements}
                value={values.requirements}
                onChange={(e) => set("requirements", e.target.value)}
                className={cn(inputCls(false), "resize-y")}
              />
            </Field>
          </div>
        )}

        {/* Step 3 — Your contact details */}
        {step === 2 && (
          <div className="space-y-5">
            <Summary
              onEdit={() => goTo(1)}
              text={[
                selected?.shortLabel,
                values.location.trim(),
                timelineLabel(values.timeline),
              ]
                .filter(Boolean)
                .join(" · ")}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={fid("name")} label="Full name" error={errors.name}>
                <input
                  id={fid("name")}
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={FIELD_LIMITS.name}
                  value={values.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={describe("name")}
                  className={inputCls(!!errors.name)}
                />
              </Field>
              <Field id={fid("company")} label="Company name" optional>
                <input
                  id={fid("company")}
                  name="company"
                  type="text"
                  autoComplete="organization"
                  maxLength={120}
                  value={values.company}
                  onChange={(e) => set("company", e.target.value)}
                  className={inputCls(false)}
                />
              </Field>
              <Field id={fid("email")} label="Email address" error={errors.email}>
                <input
                  id={fid("email")}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={FIELD_LIMITS.email}
                  value={values.email}
                  onChange={(e) => set("email", e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={describe("email")}
                  className={inputCls(!!errors.email)}
                />
              </Field>
              <Field id={fid("phone")} label="Contact number" error={errors.phone}>
                <input
                  id={fid("phone")}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={FIELD_LIMITS.phone}
                  value={values.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby={describe("phone")}
                  className={inputCls(!!errors.phone)}
                />
              </Field>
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
                  className="mt-0.5 h-4 w-4 shrink-0 accent-forest-base"
                />
                <span className="font-body text-sm leading-6 text-ink/70">
                  I agree to Pipeco contacting me about this enquiry and processing the
                  details I’ve provided, as described in the{" "}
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
              {errors.consent && (
                <p id={`${fid("consent")}-error`} className="mt-1.5 font-body text-sm text-red-600">
                  {errors.consent}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {serverError && (
        <p
          id={fid("form-error")}
          role="alert"
          className="mt-6 rounded-[2px] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700"
        >
          {serverError}
        </p>
      )}

      <div className="mt-8 flex items-center gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            disabled={status === "submitting"}
            className="group inline-flex items-center gap-2 rounded-[2px] border border-forest-base/20 px-5 py-3.5 font-display text-[15px] font-semibold text-forest-base transition-colors duration-200 ease-house hover:border-forest-base hover:bg-forest-base hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        )}
        <button
          type="submit"
          disabled={status === "submitting"}
          aria-busy={status === "submitting"}
          className="group ml-auto inline-flex flex-1 items-center justify-center gap-2.5 rounded-[2px] bg-brass px-7 py-3.5 font-display text-[15px] font-semibold text-ink transition-colors duration-200 ease-house hover:bg-brass-dark hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:flex-none"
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
      </div>
    </form>
  );
}

function Summary({ text, onEdit }: { text: string; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[3px] border border-forest-base/10 bg-paper px-4 py-3">
      <p className="min-w-0 truncate font-body text-sm text-ink/75">{text}</p>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex shrink-0 items-center gap-1 font-body text-xs font-semibold text-forest-muted underline-offset-4 transition-colors hover:text-brass-dark hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
      >
        <Pencil className="h-3 w-3" />
        Edit
      </button>
    </div>
  );
}
