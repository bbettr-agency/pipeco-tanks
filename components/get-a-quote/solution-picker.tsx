"use client";

import { ArrowRight, Check, MessageCircleQuestion } from "lucide-react";

import Container from "@/components/layout/container";
import FunnelIntro from "./funnel-intro";
import { Reveal } from "@/engine/motion";
import { funnelSolutions } from "@/config/funnel-config";
import { cn } from "@/utils/cn";
import { useFunnel } from "./funnel-context";
import FunnelImage from "./funnel-image";

/**
 * 03 — Product & solution selection. Choosing a card preselects it in the
 * enquiry form, keeps everything already entered, and scrolls to the form.
 */
export default function SolutionPicker() {
  const { values, selectSolution } = useFunnel();
  const cards = funnelSolutions.filter((s) => s.value !== "not-sure");
  const notSure = funnelSolutions.find((s) => s.value === "not-sure")!;

  return (
    <section className="bg-paper">
      <Container className="py-12 sm:py-16 md:py-28">
        <Reveal>
          <FunnelIntro
            overline="Products & solutions"
            title="Find the right solution for your project."
            description="Choose what you have in mind and we’ll start your enquiry with it – or tell us you’re not sure and we’ll advise."
          />
        </Reveal>

        {/* Phones: compact selectable rows — every option visible in about one
            screen. The whole row is the tap target. */}
        <ul className="mt-7 space-y-3 sm:hidden">
          {funnelSolutions.map((s, i) => {
            const selected = values.solution === s.value;
            const guide = s.value === "not-sure";
            return (
              <li key={s.value}>
                <button
                  type="button"
                  onClick={() => selectSolution(s.value)}
                  aria-pressed={selected}
                  aria-label={guide ? "Ask for advice – I’m not sure which tank I need" : `Get a quote for ${s.label}`}
                  className={cn(
                    "flex min-h-[104px] w-full items-center gap-3.5 rounded-[16px] border p-2.5 pr-3.5 text-left transition-[border-color,box-shadow,background-color] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                    guide
                      ? "border-transparent bg-forest-dark text-white"
                      : selected
                        ? "border-forest-base bg-white shadow-card ring-1 ring-forest-base"
                        : "border-ink/[0.08] bg-white active:border-forest-base/40"
                  )}
                >
                  <span className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[12px] bg-shell">
                    {s.image ? (
                      <FunnelImage img={{ name: `${s.image.name}-thumb`, widths: [320] }} alt="" sizes="84px" />
                    ) : guide ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-forest-base">
                        <MessageCircleQuestion className="h-8 w-8 text-sage" strokeWidth={1.5} />
                      </span>
                    ) : (
                      // Text-led stainless treatment — no misleading photograph.
                      <span className="absolute inset-0 flex flex-col justify-end bg-forest-base p-2.5">
                        <span aria-hidden className="h-px w-6 bg-brass" />
                        <span className="mt-1.5 font-display text-[13px] font-bold leading-tight text-white">
                          Stainless steel
                        </span>
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    {!guide && (
                      <span className="block font-display text-xs font-semibold tabular-nums text-brass-dark">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    )}
                    <span
                      className={cn(
                        "block font-display text-[17px] font-bold leading-[1.2] tracking-tight [text-wrap:balance]",
                        guide ? "text-white" : "text-forest-base",
                        !guide && "mt-0.5"
                      )}
                    >
                      {guide ? "Not sure? Get expert advice" : s.label}
                    </span>
                    <span className={cn("mt-1 block font-body text-sm leading-5", guide ? "text-white/70" : "text-graphite")}>
                      {s.mobileNote}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                      selected
                        ? "border-forest-base bg-forest-base text-white"
                        : guide
                          ? "border-white/30 text-white"
                          : "border-forest-base/20 text-forest-base"
                    )}
                  >
                    {selected ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <ArrowRight className="h-4 w-4" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 hidden gap-4 sm:grid sm:grid-cols-2 sm:gap-5 md:mt-12 lg:grid-cols-4 lg:gap-6">
          {cards.map((s, i) => {
            const selected = values.solution === s.value;
            return (
              <Reveal key={s.value} preset="fadeUpItem" index={i} className="flex">
                <article
                  className={cn(
                    "group flex w-full flex-col overflow-hidden rounded-[16px] border bg-white transition-[border-color,box-shadow] duration-300 ease-house",
                    selected
                      ? "border-forest-base shadow-card"
                      : "border-ink/[0.08] hover:border-forest-base/30"
                  )}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-shell sm:aspect-[16/11]">
                    {s.image ? (
                      <FunnelImage
                        img={s.image}
                        alt={s.alt}
                        sizes="(min-width: 1280px) 290px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="transition-transform duration-700 ease-house group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    ) : (
                      // Text-led treatment — no photograph that would misrepresent the range.
                      <div className="absolute inset-0 flex flex-col justify-end bg-forest-base p-6">
                        <span aria-hidden className="h-px w-10 bg-brass" />
                        <span className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight text-white">
                          {s.shortLabel}
                        </span>
                        <span className="mt-1 font-body text-sm text-sage">
                          Hygienic · corrosion-resistant
                        </span>
                      </div>
                    )}
                    {selected && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-[10px] bg-forest-base px-2.5 py-1 font-body text-xs font-semibold text-white">
                        <Check className="h-3.5 w-3.5" /> Selected
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <span className="font-display text-sm font-semibold tabular-nums text-brass-dark">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold leading-tight tracking-tight text-forest-base lg:min-h-[3.1rem]">
                      {s.label}
                    </h3>
                    <p className="mt-3 flex-1 font-body text-[15px] leading-7 text-ink/70">
                      {s.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => selectSolution(s.value)}
                      aria-pressed={selected}
                      aria-label={`Get a quote for ${s.label}`}
                      className={cn(
                        "mt-6 inline-flex min-h-[48px] items-center justify-between gap-3 rounded-[10px] border px-4 py-3 font-display text-sm font-semibold transition-colors duration-200 ease-house focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2",
                        selected
                          ? "border-forest-base bg-forest-base text-white hover:bg-forest-dark"
                          : "border-forest-base/20 text-forest-base hover:border-forest-base hover:bg-forest-base hover:text-white"
                      )}
                    >
                      {selected ? "Selected – continue" : "Get a quote for this"}
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-house group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Not sure — full-width, text-led */}
        <Reveal delay={0.1} className="mt-5 hidden sm:block lg:mt-6">
          <div
            className={cn(
              "flex flex-col gap-5 rounded-[16px] border p-6 transition-colors duration-300 md:flex-row md:items-center md:justify-between md:p-7",
              values.solution === "not-sure"
                ? "border-forest-base bg-forest-base text-white"
                : "border-forest-base/15 bg-forest-dark text-white"
            )}
          >
            <div className="flex items-start gap-4">
              <MessageCircleQuestion
                className="mt-0.5 h-6 w-6 shrink-0 text-sage"
                strokeWidth={1.5}
              />
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight">
                  {notSure.label}
                </h3>
                <p className="mt-1 max-w-2xl font-body leading-7 text-white/70">
                  {notSure.description}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => selectSolution("not-sure")}
              aria-pressed={values.solution === "not-sure"}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2.5 rounded-[10px] border border-white/30 px-5 py-3 font-display text-sm font-semibold text-white transition-colors duration-200 ease-house hover:border-white/70 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-forest-dark"
            >
              Ask for advice
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
