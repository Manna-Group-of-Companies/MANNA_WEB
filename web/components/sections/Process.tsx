"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMode } from "../Mode";
import { PROCESS_STEPS } from "@/lib/content";
import { SCROLL } from "@/lib/config";
import { scroll } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

export function Process() {
  const mode = useMode();
  if (mode === "static") return <ProcessStatic />;
  // Don't pin until we know motion is allowed: GSAP moves the node into a
  // pin-spacer, which React can't unmount cleanly if we then switch to static.
  return <ProcessPinned enabled={mode === "3d"} />;
}

/** Pinned + scrubbed: the 3D tyre transforms while the copy steps through 1–5. */
function ProcessPinned({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Layout effect: the pin must be reverted before React removes the node.
  useLayoutEffect(() => {
    if (!enabled || !ref.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top top",
        end: `+=${SCROLL.processPinPercent}%`,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          scroll.process = self.progress;
          if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`;
          const step = Math.min(PROCESS_STEPS.length - 1, Math.floor(self.progress * PROCESS_STEPS.length));
          setActive((prev) => (prev === step ? prev : step));
        },
        onLeaveBack: () => (scroll.process = 0),
      });
    }, ref);
    return () => ctx.revert();
  }, [enabled]);

  return (
    <section id="process" ref={ref} className="relative h-svh overflow-hidden" aria-label="The retreading process">
      <div className="mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-10 md:flex-row md:items-center md:justify-start md:px-8 md:pb-0">
        <div className="relative w-full md:w-[44%]">
          <p className="eyebrow mb-4 md:mb-6">The retreading process</p>

          <div className="flex gap-5 md:gap-8">
            {/* progress rail */}
            <div className="relative hidden w-px shrink-0 bg-white/12 md:block" aria-hidden>
              <div ref={bar} className="absolute inset-0 origin-top scale-y-0 bg-accent" />
            </div>

            <ol className="relative min-h-[230px] w-full md:min-h-[320px]">
              {PROCESS_STEPS.map((s, i) => (
                <li
                  key={s.n}
                  aria-current={i === active ? "step" : undefined}
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    i === active
                      ? "translate-y-0 opacity-100"
                      : i < active
                        ? "pointer-events-none -translate-y-8 opacity-0"
                        : "pointer-events-none translate-y-8 opacity-0"
                  }`}
                >
                  <p className="font-display text-sm font-bold tracking-widest text-accent">
                    {s.n} <span className="text-white/35">/ 05</span>
                  </p>
                  <h3 className="mt-2 font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-white md:text-6xl">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-white/50">{s.tag}</p>
                  <p className="mt-4 max-w-md text-white/70 md:mt-6 md:text-lg">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* step dots */}
          <div className="mt-4 flex gap-2 md:mt-8 md:pl-[calc(2rem+1px)]" aria-hidden>
            {PROCESS_STEPS.map((s, i) => (
              <span
                key={s.n}
                className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-10 bg-accent" : i < active ? "w-4 bg-white/60" : "w-4 bg-white/15"}`}
              />
            ))}
          </div>
        </div>
      </div>
      {/* keep copy legible over the tyre on phones */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-charcoal via-charcoal/80 to-transparent md:hidden" />
    </section>
  );
}

/** prefers-reduced-motion: the same five steps as a plain list beside a still. */
function ProcessStatic() {
  return (
    <section id="process" className="relative bg-charcoal py-24 md:py-32" aria-label="The retreading process">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-8">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-[#1b1c20]">
          <Image src="/fallback/tyre.jpg" alt="A finished retreaded truck tyre" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <p className="eyebrow mb-6">The retreading process</p>
          <ol className="space-y-8">
            {PROCESS_STEPS.map((s) => (
              <li key={s.n}>
                <p className="font-display text-sm font-bold tracking-widest text-accent">{s.n}</p>
                <h3 className="font-display text-3xl font-extrabold text-white">
                  {s.title} <span className="text-base font-semibold text-white/50">· {s.tag}</span>
                </h3>
                <p className="mt-2 text-white/70">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
