"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMode } from "../Mode";

export function Hero() {
  const mode = useMode();
  const ref = useRef<HTMLElement>(null);

  // Headline slides in on load; fades out as the hero tyre lifts.
  useEffect(() => {
    if (mode !== "3d" || !ref.current) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-hero]");
      gsap.set(items, { opacity: 0, y: 40 });
      gsap.to(items, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.1, delay: 0.1 });
      gsap.to("[data-hero-copy]", {
        opacity: 0,
        y: -80,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom 40%", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [mode]);

  return (
    <section id="hero" ref={ref} className="relative flex h-svh min-h-[600px] items-start overflow-hidden">
      {mode === "static" && (
        <Image
          src="/fallback/hero.jpg"
          alt="A pile of truck tyres under studio light"
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom"
        />
      )}
      <div data-hero-copy className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 md:px-8 md:pt-36">
        <p data-hero className="eyebrow mb-5">
          Tyre retreading · Perumbavoor, Kerala
        </p>
        <h1 data-hero className="font-display text-[13vw] leading-[0.88] font-extrabold tracking-[-0.03em] text-white sm:text-7xl lg:text-[7.5rem]">
          Giving Tyres
          <br />a <span className="text-accent">Second Life</span>
        </h1>
        <p data-hero className="mt-6 max-w-md text-base text-white/70 md:text-lg">
          Retreading, tread rubber and compounds from three decades in rubber, for fleets across India, the Middle East
          and Africa.
        </p>
        <div data-hero className="mt-8 flex flex-wrap gap-3">
          <a href="#contact" className="btn-accent">
            Get a retreading quote
          </a>
          <a href="#process" className="btn-ghost">
            See the process
          </a>
        </div>
      </div>
      {mode === "3d" && (
        <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center" aria-hidden>
          <span className="flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/40">
            Scroll
            <span className="h-10 w-px animate-pulse bg-gradient-to-b from-white/50 to-transparent" />
          </span>
        </div>
      )}
    </section>
  );
}
