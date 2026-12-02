import Image from "next/image";

import Container from "@/components/layout/container";
import SectionIntro from "@/components/ui/section-intro";
import MobileCarousel from "@/components/ui/mobile-carousel";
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

/* 01 — Hero ──────────────────────────────────────────────────────────────── */
export function FunnelHero() {
  const hero = heroStack({ character: "precise" });

  return (
    <section
      id="funnel-hero"
      className="relative isolate overflow-hidden bg-forest-deepest text-white"
    >
      <Image
        src={funnelHero.image}
        alt={funnelHero.imageAlt}
        fill
        priority
        sizes="100vw"
        quality={85}
        className="-z-20 object-cover"
        style={{ objectPosition: "65% 55%" }}
      />
      {/* Forest wash, strongest behind the text column, clearing to the right
          so the tank stays readable. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(90deg, rgba(5,31,32,0.92) 0%, rgba(5,31,32,0.82) 38%, rgba(5,31,32,0.45) 68%, rgba(5,31,32,0.25) 100%)",
        }}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-forest-deepest/35 md:hidden" />

      <Container className="flex min-h-[min(640px,calc(100svh-4rem))] flex-col justify-center py-14 md:min-h-[min(680px,calc(100svh-5rem))] md:py-20">
        <div className="max-w-[54rem]">
          <Reveal {...hero.step(0)}>
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-10 bg-brass" />
              <p className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-brass-light">
                {funnelHero.eyebrow}
              </p>
            </div>
          </Reveal>

          {/* LCP — never animated. */}
          <h1 className="mt-6 font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tightest sm:text-6xl lg:text-[4.25rem]">
            {funnelHero.headline}
            <span className="block text-sage">{funnelHero.headlineAccent}</span>
          </h1>

          <Reveal
            {...hero.step(1)}
            as="p"
            className="mt-6 max-w-xl font-body text-lg leading-8 text-white/80"
          >
            {funnelHero.body}
          </Reveal>

          <Reveal {...hero.step(2)} className="mt-8">
            <EnquiryButton className="w-full sm:w-auto">{funnelHero.cta}</EnquiryButton>
            <p className="mt-4 font-body text-sm leading-6 text-white/60">
              {funnelHero.microcopy}
            </p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* 02 — Immediate credibility ─────────────────────────────────────────────── */
export function TrustStrip() {
  return (
    <section aria-label="Why Pipeco" className="border-b border-ink/[0.07] bg-white">
      <Container>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {trustPillars.map((p, i) => (
            <li
              key={p.title}
              className={cn(
                "py-6 sm:py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0",
                i > 0 && "border-t border-ink/[0.07] sm:border-t-0",
                i % 2 === 1 && "sm:border-l sm:pl-8",
                i >= 2 && "sm:border-t lg:border-t-0",
                i > 0 && "lg:border-l lg:border-ink/[0.07]",
                i === 2 && "lg:pl-8"
              )}
            >
              <p className="font-display text-[15px] font-semibold tracking-tight text-forest-base">
                {p.title}
              </p>
              <p className="mt-1.5 font-body text-sm leading-6 text-graphite">
                {p.body}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* 04 — Industries ────────────────────────────────────────────────────────── */
export function FunnelIndustries() {
  return (
    <section className="bg-forest-dark text-white">
      <Container className="py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionIntro
                tone="dark"
                overline="Industries & applications"
                title="Water storage solutions for your industry."
                description="If your site depends on stored water, we can help. Pipeco storage is supplied and installed for:"
              />
            </Reveal>
            <Reveal delay={0.1} className="mt-10 hidden lg:block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[4px]">
                <Image
                  src="/images/products/pressed-steel-tanks/image9.png"
                  alt="Pipeco pressed steel sectional water tank on an elevated steel stand"
                  fill
                  sizes="(min-width: 1024px) 34vw, 0px"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>

          <ol className="lg:col-span-7 lg:pt-2">
            {funnelIndustries.map((ind, i) => (
              <Reveal
                key={ind.name}
                as="li"
                preset="fadeUpItem"
                index={i}
                className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-white/12 py-7 last:border-b md:grid-cols-[3.5rem_1fr_1.3fr] md:gap-8 md:py-8"
              >
                <span className="font-display text-sm font-semibold tabular-nums text-brass-light">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight md:text-2xl">
                  {ind.name}
                </h3>
                <p className="col-start-2 font-body leading-7 text-white/65 md:col-start-3">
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
  const images = funnelProjects.map((p) => ({ src: p.src, alt: p.alt, caption: p.caption }));

  return (
    <section className="bg-white">
      <Container className="py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <SectionIntro
              overline="Installations"
              title="Engineered for real-world projects."
              description="From civil foundations to crane-assisted elevated installations – genuine Pipeco work on the ground."
            />
          </Reveal>
        </div>

        {/* Mobile — swipeable */}
        <MobileCarousel
          images={images}
          aspect="aspect-[4/3]"
          className="mt-10 md:hidden"
        />

        {/* Desktop — editorial grid */}
        <div className="mt-14 hidden grid-cols-6 gap-4 md:grid lg:gap-5">
          {funnelProjects.map((p, i) => (
            <Reveal
              key={p.src}
              as="figure"
              preset="fadeUpItem"
              index={i}
              className={cn(
                "group",
                i === 0 && "col-span-4 row-span-2",
                i === 1 && "col-span-2 row-span-2",
                i > 1 && "col-span-2"
              )}
            >
              <div
                className={cn(
                  "relative overflow-hidden rounded-[4px] bg-shell",
                  i < 2 ? "h-[26rem] lg:h-[32rem]" : "aspect-[4/3]"
                )}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes={i === 0 ? "(min-width: 768px) 66vw" : "(min-width: 1024px) 33vw, 50vw"}
                  className="object-cover transition-transform duration-700 ease-house group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              </div>
              <figcaption className="mt-3 font-body text-sm text-graphite">
                {p.caption}
              </figcaption>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* 06 — Why choose Pipeco ─────────────────────────────────────────────────── */
export function FunnelWhy() {
  return (
    <section className="bg-shell">
      <Container className="py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionIntro
              overline="Why Pipeco"
              title="More than a water tank supplier."
              description="One accountable partner from the right tank choice to the foundations it stands on and the team that installs it."
            />
            <EnquiryButton className="mt-9 hidden lg:inline-flex">
              Request a Project Quote
            </EnquiryButton>
          </Reveal>

          <div className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7">
            {funnelWhy.map((w, i) => (
              <Reveal
                key={w.title}
                preset="fadeUpItem"
                index={i}
                className="border-t border-forest-base/15 py-7"
              >
                <span className="font-display text-sm font-semibold tabular-nums text-brass-dark">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-forest-base">
                  {w.title}
                </h3>
                <p className="mt-2.5 font-body leading-7 text-ink/70">{w.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* 07 — Process ───────────────────────────────────────────────────────────── */
export function FunnelProcess() {
  return (
    <section className="bg-white">
      <Container className="py-20 md:py-28">
        <Reveal>
          <SectionIntro
            overline="How it works"
            title="What happens after you enquire."
            description="A clear, four-stage path from your first message to delivery on site."
          />
        </Reveal>

        <ol className="mt-14 grid gap-0 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {funnelProcess.map((s, i) => (
            <Reveal
              key={s.title}
              as="li"
              preset="fadeUpItem"
              index={i}
              className="relative flex gap-5 pb-10 last:pb-0 md:block md:pb-10 md:pr-6 lg:pb-0"
            >
              {/* Vertical rail on mobile */}
              <span
                aria-hidden
                className="absolute left-[1.1875rem] top-11 h-[calc(100%-2.75rem)] w-px bg-forest-base/15 md:hidden"
              />
              <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-forest-base/20 bg-white font-display text-sm font-bold tabular-nums text-forest-base">
                {String(i + 1).padStart(2, "0")}
              </span>
              {/* Horizontal rule on desktop */}
              <span
                aria-hidden
                className="absolute left-14 right-0 top-5 hidden h-px bg-forest-base/15 lg:block lg:last:hidden"
              />
              <div className="md:mt-6">
                <h3 className="font-display text-lg font-bold tracking-tight text-forest-base">
                  {s.title}
                </h3>
                <p className="mt-2 font-body leading-7 text-ink/70">{s.body}</p>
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
      <Image
        src="/images/products/grp-tanks/grp-tank-wide.jpeg"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-forest-deepest/85" />
      <Container className="py-20 text-center md:py-28">
        <Reveal>
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 flex items-center justify-center gap-3">
              <span aria-hidden className="h-px w-10 bg-brass" />
              <span className="font-body text-sm font-medium text-sage">
                Start your project
              </span>
              <span aria-hidden className="h-px w-10 bg-brass" />
            </div>
            <h2 className="font-display text-4xl font-bold leading-[1.06] tracking-tightest md:text-5xl">
              Let’s find the right water storage solution for your project.
            </h2>
            <p className="mx-auto mt-6 max-w-xl font-body text-lg leading-8 text-white/75">
              Tell us what you need and connect with the Pipeco team.
            </p>
            <EnquiryButton className="mt-9 w-full sm:w-auto">
              Request a Project Quote
            </EnquiryButton>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
