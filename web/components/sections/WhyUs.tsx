"use client";

import Image from "next/image";
import { useRef } from "react";
import { REASONS, STATS } from "@/lib/content";
import { useReveal } from "@/lib/useReveal";

export function WhyUs() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section id="why" ref={ref} className="relative z-10 overflow-hidden bg-[#101114] py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <p data-reveal className="eyebrow mb-4">
              Why choose us
            </p>
            <h2 data-reveal className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-white md:text-6xl">
              Thirty years of rubber,
              <br />
              <span className="text-accent">one plant you can visit.</span>
            </h2>

            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10">
              {STATS.map((s, i) => (
                <div key={s.label} data-reveal data-delay={i * 0.06} className="border-t border-white/12 pt-5">
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="font-display text-4xl font-extrabold tracking-tight whitespace-nowrap text-white sm:text-5xl lg:text-6xl">{s.value}</span>
                    <span className="ml-2 inline-block text-sm font-semibold uppercase tracking-widest text-accent">{s.unit}</span>
                    <p className="mt-2 text-sm text-white/55">{s.label}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-4">
            <div data-reveal="right" className="relative aspect-[16/9] overflow-hidden rounded-3xl">
              <Image src="/images/quality-600.jpg" alt="Quality testing at the Manna plant" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
            {REASONS.map((r, i) => (
              <div
                key={r.title}
                data-reveal="right"
                data-delay={i * 0.06}
                className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 transition-colors hover:border-accent/50"
              >
                <h3 className="flex items-center gap-3 font-display text-lg font-bold text-white">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden />
                  {r.title}
                </h3>
                <p className="mt-2 pl-5 text-sm leading-relaxed text-white/60">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
