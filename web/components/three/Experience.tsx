"use client";

import { Component, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { detectTier, type Tier } from "@/lib/device";
import { loadStore } from "@/lib/store";
import { forceStatic, useMode } from "../Mode";

// The canvas, three.js, rapier and postprocessing are split into their own chunk
// and only fetched on the client, after the page shell has rendered.
const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => null });

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[3d] falling back to static images:", err);
    loadStore.set({ phase: "ready", progress: 1 });
    forceStatic();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}


/** Fixed full-screen canvas behind the page. Renders nothing in static mode. */
export function Experience() {
  const mode = useMode();
  const [tier, setTier] = useState<Tier | null>(null);
  // No loading screen: the page shows at once and the 3D fades in behind it when ready.
  const ready = useSyncExternalStore(loadStore.subscribe, () => loadStore.get().phase === "ready", () => false);

  useEffect(() => {
    if (mode !== "3d") return;
    loadStore.set({ phase: "scene", progress: 0.05 });
    setTier(detectTier());
  }, [mode]);

  if (mode !== "3d" || !tier) return null;

  return (
    <div id="webgl" aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="h-full w-full transition-opacity duration-1000 ease-out" style={{ opacity: ready ? 1 : 0 }}>
        <WebGLBoundary>
          <Scene tier={tier} />
        </WebGLBoundary>
      </div>
    </div>
  );
}
