"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMode } from "../Mode";
import { SCROLL } from "@/lib/config";

/** Scroll runway while one tyre lifts out of the pile and turns to face the camera. */
export function Spotlight() {
  const mode = useMode();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (mode !== "3d" || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ scrollTrigger: { trigger: ref.current, start: "top 30%", end: "bottom bottom", scrub: true } })
        .fromTo("[data-spot]", { opacity: 0, y: 60 }, { opacity: 1, y: 0, stagger: 0.1, ease: "power2.out" })
        .to("[data-spot]", { opacity: 0, y: -40, stagger: 0.05, ease: "power2.in" }, "+=0.6");
    }, ref);
    return () => ctx.revert();
  }, [mode]);

  if (mode === "static") return null;

  return (
    <section id="spotlight" ref={ref} className="relative" style={{ height: `${SCROLL.spotlightVh}vh` }}>
      <div className="sticky top-0 flex h-svh items-end pb-16 md:items-center md:pb-0">
        <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
          <div className="max-w-sm">
            <p data-spot className="eyebrow mb-4">
              One casing
            </p>
            <h2 data-spot className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-white md:text-6xl">
              Built to outlast its first tread.
            </h2>
            <p data-spot className="mt-5 text-white/65">
              A good truck casing is engineered for more than one life. We pull it from the pile and rebuild it to run
              again.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
