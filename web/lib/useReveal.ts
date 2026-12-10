"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMode } from "@/components/Mode";

gsap.registerPlugin(ScrollTrigger);

/** Fade + slide every [data-reveal] child of `scope` in as it enters the viewport. */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  const mode = useMode();
  useEffect(() => {
    if (mode !== "3d" || !scope.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const dir = el.dataset.reveal === "left" ? { x: -48 } : el.dataset.reveal === "right" ? { x: 48 } : { y: 48 };
        gsap.from(el, {
          ...dir,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    }, scope);
    return () => ctx.revert();
  }, [mode, scope]);
}
