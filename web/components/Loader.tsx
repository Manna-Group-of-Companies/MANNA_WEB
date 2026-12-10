"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { loadStore } from "@/lib/store";
import { useMode } from "./Mode";

const PHASE_LABEL: Record<string, string> = {
  idle: "Starting",
  scene: "Preparing the studio",
  model: "Loading tyre",
  physics: "Warming up physics",
  ready: "Ready",
};

export function Loader() {
  const mode = useMode();
  const state = useSyncExternalStore(loadStore.subscribe, loadStore.get, loadStore.get);
  const [gone, setGone] = useState(false);
  const done = mode === "static" || state.phase === "ready";

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 700);
    return () => clearTimeout(t);
  }, [done]);

  // Safety net: never trap the visitor behind the loader.
  useEffect(() => {
    const t = setTimeout(() => loadStore.set({ phase: "ready", progress: 1 }), 15000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = done ? "" : "hidden";
  }, [done]);

  if (gone) return null;
  const pct = Math.round(state.progress * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${pct}%`}
      className={`loader-failsafe fixed inset-0 z-[100] flex flex-col items-center justify-center bg-charcoal transition-opacity duration-700 ${
        done ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative mb-10 h-24 w-24">
        <svg viewBox="0 0 100 100" className="h-full w-full animate-[spin_2.4s_linear_infinite]">
          <circle cx="50" cy="50" r="44" fill="none" stroke="#2a2b30" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="10"
            strokeDasharray={`${(pct / 100) * 276} 276`}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
            style={{ transition: "stroke-dasharray 300ms ease" }}
          />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="48" y="2" width="4" height="9" fill="#141518" transform={`rotate(${i * 30} 50 50)`} />
          ))}
        </svg>
      </div>
      <p className="font-display text-5xl font-extrabold tabular-nums tracking-tight text-white">{pct}%</p>
      <p className="mt-3 text-xs uppercase tracking-[0.3em] text-white/50">{PHASE_LABEL[state.phase]}</p>
    </div>
  );
}
