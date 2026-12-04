import {
  Droplets,
  Factory,
  HardHat,
  Headset,
  Layers,
  Ruler,
  Truck,
  Wrench,
} from "lucide-react";

import Container from "@/components/layout/container";
import FunnelIntro from "./funnel-intro";
import { Reveal, heroStack } from "@/engine/motion";
import {
  funnelHero,
  funnelIndustries,
  funnelProcess,
  funnelProjects,
  funnelWhy,
  trustPillars,
} from "@/config/funnel-config";
import { cn } from "@/utils/cn";
import EnquiryButton from "./cta";
import FunnelImage, { funnelSrc } from "./funnel-image";
import ProjectCarousel from "./project-carousel";

/* 01 — Hero ──────────────────────────────────────────────────────────────── */
export function FunnelHero() {
  const hero = heroStack({ character: "precise" });

  return (
    <section
      id="funnel-hero"
      className="relative isolate overflow-hidden bg-forest-deepest text-white"
    >
      {/* Genuine Pipeco GRP tank. Portrait crop on phones, full frame above.
          Never faded in — it is the LCP. */}
      <picture>
        <source media="(max-width: 639px)" srcSet={funnelHero.imageMobile} />
        <source
          srcSet={funnelHero.image.widths
            .map((w) => `${funnelSrc(funnelHero.image, w)} ${w}w`)
            .join(", ")}
          sizes="100vw"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={funnelSrc(funnelHero.image)}
          alt={funnelHero.imageAlt}
          {...{ fetchpriority: "high" }}
          decoding="sync"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_60%]"
        />
      </picture>

      {/* Balanced wash: even across the frame so the tank stays visible, a
          touch deeper through the centre band where the text sits. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 sm:hidden"
        style={{
          background:
            "linear-gradient(to bottom, rgba(5,31,32,0.78) 0%, rgba(5,31,32,0.66) 42%, rgba(5,31,32,0.32) 70%, rgba(5,31,32,0.5) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 hidden sm:block"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(5,31,32,0.62) 0%, rgba(5,31,32,0.46) 70%, rgba(5,31,32,0.38) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 hidden h-1/3 sm:block"
        style={{ background: "linear-gradient(to top, rgba(5,31,32,0.55), transparent)" }}
      />

      <Container className="flex min-h-[min(calc(100svh-4rem),600px)] flex-col items-center justify-start pb-10 pt-8 text-center max-sm:[@media(max-height:640px)]:pt-5 sm:min-h-[540px] sm:justify-center sm:py-12 md:min-h-[600px] md:py-20 lg:min-h-[min(calc(100svh-5rem),680px)]">
        <Reveal {...hero.step(0)}>
          <div className="flex items-center justify-center gap-3">
            <span aria-hidden className="hidden h-px w-10 bg-brass sm:block" />
            <p className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-brass-light min-[400px]:tracking-[0.18em] sm:tracking-[0.22em]">
              {funnelHero.eyebrow}
            </p>
            <span aria-hidden className="hidden h-px w-10 bg-brass sm:block" />
          </div>
        </Reveal>

        {/* LCP — never animated. Intentional two-line break. */}
        <h1 className="mt-4 font-display text-[clamp(2.15rem,10.4vw,2.7rem)] max-sm:[@media(max-height:640px)]:mt-3 max-sm:[@media(max-height:640px)]:text-[2rem] font-extrabold leading-[1.04] tracking-tightest [text-wrap:balance] sm:mt-6 sm:text-6xl lg:text-[4.5rem]">
          <span className="block">{funnelHero.headline}</span>
          <span className="block text-sage">{funnelHero.headlineAccent}</span>
        </h1>

        <Reveal
          {...hero.step(1)}
          as="p"
          className="mx-auto mt-4 max-w-[34rem] font-body text-base leading-6 max-sm:[@media(max-height:640px)]:mt-3 max-sm:[@media(max-height:640px)]:text-[15px] max-sm:[@media(max-height:640px)]:leading-[1.35rem] text-white/90 [text-wrap:balance] sm:mt-6 sm:text-[17px] sm:leading-7 sm:text-white/85 md:text-lg md:leading-8"
        >
          <span className="sm:hidden">{funnelHero.mobileBody}</span>
          <span className="hidden sm:inline">{funnelHero.body}</span>
        </Reveal>

        <Reveal {...hero.step(2)} className="mt-6 w-full sm:mt-8 sm:w-auto max-sm:[@media(max-height:640px)]:mt-4">
          <EnquiryButton className="w-full min-h-[52px] sm:w-auto">{funnelHero.cta}</EnquiryButton>
        </Reveal>
      </Container>
    </section>
  );
}

/* 02 — Immediate credibility ─────────────────────────────────────────────── */
const trustIcons = [Factory, Truck, Layers, Wrench];

export function TrustStrip() {
  return (
    <section aria-label="Why Pipeco" className="border-b border-ink/[0.07] bg-white">
      <Container>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {trustPillars.map((p, i) => {
            const Icon = trustIcons[i];
            return (
              <li
                key={p.title}
                className={cn(
                  "flex flex-col items-start gap-2.5 py-5 pr-3 sm:flex-row sm:gap-4 sm:py-7 sm:pr-0 lg:px-7 lg:first:pl-0 lg:last:pr-0",
                  i % 2 === 1 && "border-l border-ink/[0.07] pl-4 sm:pl-7",
                  i >= 2 && "border-t border-ink/[0.07] sm:border-t-0",
                  i === 2 && "lg:border-l lg:border-ink/[0.07]"
                )}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-mint text-forest-base">
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <div>
                  <p className="font-display text-[15px] font-semibold leading-snug tracking-tight text-forest-base sm:text-base sm:leading-snug">
                    {p.title}
                  </p>
                  <p className="mt-1 hidden font-body text-[15px] leading-6 text-graphite sm:block">{p.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

/* 04 — Industries ────────────────────────────────────────────────────────── */
export function FunnelIndustries() {
  return (
    <section className="bg-forest-dark text-white">
      <Container className="py-12 sm:py-16 md:py-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <FunnelIntro
                tone="dark"
                overline="Industries & applications"
                title="Water storage solutions for your industry."
                description="If your site depends on stored water, we can help. Pipeco storage is supplied and installed for:"
              />
            </Reveal>
            <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[16px] lg:block">
              <FunnelImage
                img={{ name: "industries-elevated", widths: [960] }}
                alt="Pipeco pressed steel sectional water tank on an elevated steel stand"
                sizes="34vw"
              />
            </div>
          </div>

          {/* Phones: scannable 2-column sector grid */}
          <ul className="-mt-2 grid grid-cols-2 gap-x-4 md:hidden">
            {funnelIndustries.map((ind, i) => (
              <li
                key={ind.name}
                className={cn(
                  "border-t border-white/15 py-4",
                  i === funnelIndustries.length - 1 && "col-span-2"
                )}
              >
                <span className="font-display text-xs font-semibold tabular-nums text-brass-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-1.5 font-display text-[17px] font-bold leading-snug tracking-tight">
                  {ind.name}
                </h3>
                <p className="mt-1 font-body text-sm leading-5 text-white/65">{ind.short}</p>
              </li>
            ))}
          </ul>

          <ol className="hidden md:block lg:col-span-7 lg:pt-2">
            {funnelIndustries.map((ind, i) => (
              <Reveal
                key={ind.name}
                as="li"
                preset="fadeUpItem"
                index={i}
                className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-t border-white/15 py-5 last:border-b md:grid-cols-[3.5rem_1fr_1.3fr] md:gap-x-8 md:py-8"
              >
                <span className="pt-1 font-display text-sm font-semibold tabular-nums text-brass-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-lg font-bold tracking-tight md:text-2xl">
                  {ind.name}
                </h3>
                <p className="col-start-2 mt-1.5 font-body text-[15px] leading-6 text-white/65 md:col-start-3 md:mt-0 md:text-base md:leading-7">
                  {ind.note}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

/* 05 — Real projects ─────────────────────────────────────────────────────── */
export function FunnelProjects() {
  return (
    <section className="bg-white">
      <Container className="py-12 sm:py-16 md:py-28">
        <Reveal>
          <FunnelIntro
            overline="Installations"
            title="Engineered for real-world projects."
            description="From civil foundations to crane-assisted elevated installations – genuine Pipeco work on the ground."
          />
        </Reveal>

        {/* Mobile — swipeable with counter, arrows and dots */}
        <ProjectCarousel className="mt-10 md:hidden" />

        {/* Tablet / desktop — editorial grid: 2 feature images, then 3 */}
        <div className="mt-14 hidden grid-cols-6 gap-4 md:grid lg:gap-5">
          {funnelProjects.map((p, i) => (
            <figure
              key={p.img.name}
              className={cn("group", i === 0 ? "col-span-4" : i === 1 ? "col-span-2" : "col-span-2")}
            >
              <div
                className={cn(
                  "relative overflow-hidden rounded-[16px] bg-shell",
                  i < 2 ? "h-[24rem] lg:h-[30rem]" : "aspect-[4/3]"
                )}
              >
                <FunnelImage
                  img={p.img}
                  alt={p.alt}
                  sizes={i === 0 ? "(min-width: 1280px) 850px, 66vw" : "(min-width: 1280px) 420px, 33vw"}
                  className="transition-transform duration-700 ease-house group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              </div>
              <figcaption className="mt-3 font-body text-sm text-graphite">{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* 06 — Why choose Pipeco ─────────────────────────────────────────────────── */
const whyIcons = [Ruler, Droplets, HardHat, Headset];

export function FunnelWhy() {
  return (
    <section className="bg-shell">
      <Container className="py-12 sm:py-16 md:py-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <FunnelIntro
              overline="Why Pipeco"
              title="More than a water tank supplier."
              description="One accountable partner – from choosing the right tank to the foundations it stands on and the team that installs it."
            />
            <EnquiryButton className="mt-9 hidden lg:inline-flex">Request a Project Quote</EnquiryButton>
          </Reveal>

          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-4 lg:col-span-7">
            {funnelWhy.map((w, i) => {
              const Icon = whyIcons[i];
              return (
                <Reveal
                  key={w.title}
                  as="li"
                  preset="fadeUpItem"
                  index={i}
                  className="flex flex-col border-t border-forest-base/15 pt-4 sm:rounded-[16px] sm:border-0 sm:bg-white sm:p-7"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-forest-base text-white sm:h-11 sm:w-11">
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="mt-3 font-display text-base font-bold leading-snug tracking-tight text-forest-base sm:mt-5 sm:text-lg sm:leading-snug">
                      {w.title}
                    </h3>
                    <p className="mt-1 font-body text-sm leading-5 text-ink/70 sm:mt-1.5 sm:text-[15px] sm:leading-6">{w.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/* 07 — Process ───────────────────────────────────────────────────────────── */
export function FunnelProcess() {
  return (
    <section className="bg-white">
      <Container className="py-12 sm:py-16 md:py-28">
        <Reveal>
          <FunnelIntro
            overline="How it works"
            title="What happens after you enquire."
            description="Four clear stages from your first message to delivery on site."
          />
        </Reveal>

        {/* Phones: compact "what happens next" timeline leading into the form */}
        <ol className="mt-8 md:hidden">
          {funnelProcess.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[2.25rem_1fr] gap-x-4 pb-6 last:pb-0">
              {i < funnelProcess.length - 1 && (
                <span aria-hidden className="absolute left-[1.0625rem] top-10 h-[calc(100%-2.75rem)] w-0.5 rounded-full bg-forest-base/15" />
              )}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-base font-display text-[13px] font-bold tabular-nums text-white">
                {i + 1}
              </span>
              <div className="pt-1">
                <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight text-forest-base">
                  {s.title}
                </h3>
                <p className="mt-1 font-body text-[15px] leading-6 text-ink/70">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <ol className="relative mt-10 hidden gap-3 md:mt-14 md:grid md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {funnelProcess.map((s, i) => (
            <Reveal
              key={s.title}
              as="li"
              preset="fadeUpItem"
              index={i}
              className="relative flex gap-4 rounded-[16px] border border-forest-base/15 bg-paper p-5 md:block md:p-7"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-base font-display text-sm font-bold tabular-nums text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-brass-dark md:mt-6">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold leading-snug tracking-tight text-forest-base">
                  {s.title}
                </h3>
                <p className="mt-1.5 font-body text-[15px] leading-6 text-ink/70">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* 10 — Final CTA ─────────────────────────────────────────────────────────── */
export function FunnelFinalCta() {
  return (
    <section className="relative isolate overflow-hidden bg-forest-deepest text-white">
      <FunnelImage
        img={{ name: "cta-grp-tank", widths: [828, 1600] }}
        alt=""
        sizes="100vw"
        className="-z-20"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-forest-deepest/80" />
      <Container className="py-12 text-center sm:py-16 md:py-28">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center justify-center gap-3">
            <span aria-hidden className="h-px w-10 bg-brass" />
            <span className="font-body text-sm font-medium text-sage">Start your project</span>
            <span aria-hidden className="h-px w-10 bg-brass" />
          </div>
          <h2 className="font-display text-[1.75rem] font-bold leading-[1.08] tracking-tightest [text-wrap:balance] sm:text-4xl md:text-5xl">
            Let’s find the right water storage solution for your project.
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-body text-base leading-6 sm:mt-5 sm:text-[17px] sm:leading-7 text-white/80 md:text-lg md:leading-8">
            Tell us what you need and connect with the Pipeco team.
          </p>
          <EnquiryButton className="mt-6 w-full min-h-[52px] sm:mt-8 sm:w-auto">Request a Project Quote</EnquiryButton>
        </div>
      </Container>
    </section>
  );
}
