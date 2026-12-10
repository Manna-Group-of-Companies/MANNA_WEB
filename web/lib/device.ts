"use client";

import { useEffect, useState } from "react";

export type Tier = "high" | "low";

/** Phones, ≤4 cores or ≤4 GB RAM get the light scene: 8 tyres, no shadows, no blur. */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "low" || forced === "high") return forced;
  return small || cores <= 4 || mem <= 4 ? "low" : "high";
}

export function usePrefersReducedMotion() {
  // null until mounted, so the server render and first client render agree.
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forced = new URLSearchParams(window.location.search).get("motion");
    const update = () => setReduced(forced === "reduce" ? true : mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}
