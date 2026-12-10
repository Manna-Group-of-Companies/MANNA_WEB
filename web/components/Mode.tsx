"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/device";

/**
 * "3d"     – full WebGL experience
 * "static" – prefers-reduced-motion, no WebGL, or the 3D scene crashed:
 *            still images, no pinning, no smooth scroll
 * null     – not decided yet (server render / first client render)
 */
export type Mode = "3d" | "static" | null;

const ModeContext = createContext<Mode>(null);

let forceStaticImpl: () => void = () => {};
/** Drop to the static site (called when WebGL is missing or the scene throws). */
export const forceStatic = () => forceStaticImpl();

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    forceStaticImpl = () => setNoGL(true);
    if (!hasWebGL()) setNoGL(true);
    return () => {
      forceStaticImpl = () => {};
    };
  }, []);

  const mode: Mode = reduced === null ? null : reduced || noGL ? "static" : "3d";
  return <ModeContext.Provider value={mode}>{children}</ModeContext.Provider>;
}

export const useMode = () => useContext(ModeContext);
