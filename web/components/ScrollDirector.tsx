"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { renderControl, scroll } from "@/lib/store";
import { SCROLL } from "@/lib/config";
import { useMode } from "./Mode";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis smooth scroll + the ScrollTriggers that feed the 3D scene.
 * The pinned process section owns its own trigger (see sections/Process.tsx).
 */
export function ScrollDirector() {
  const mode = useMode();

  useEffect(() => {
    if (mode !== "3d") return;

    const lenis = new Lenis({ lerp: SCROLL.lenisLerp, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // In-page anchor links go through Lenis so they glide.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.6 });
    };
    document.addEventListener("click", onClick);

    const ctx = gsap.context(() => {
      // Section 2: hero tyre lifts out (0 at top of page → 1 when the spotlight section ends)
      ScrollTrigger.create({
        trigger: "#hero",
        start: "top top",
        endTrigger: "#spotlight",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => (scroll.hero = self.progress),
      });

      // Sections 4+: content covers the canvas, then rendering stops entirely
      ScrollTrigger.create({
        trigger: "#products",
        start: "top bottom",
        end: "top 20%",
        scrub: true,
        onUpdate: (self) => {
          scroll.outro = self.progress;
          const el = document.getElementById("webgl");
          if (el) el.style.opacity = String(1 - self.progress);
          renderControl.setActive(self.progress < 0.999);
        },
      });
    });

    // Pins are created by child effects; sort + refresh once everything has mounted.
    const id = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(id);
      ctx.revert();
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [mode]);

  return null;
}
