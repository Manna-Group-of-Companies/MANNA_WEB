import { useEffect, useState } from 'react';

export type Tier = 'high' | 'low';

/** Phones, ≤4 cores or ≤4 GB RAM get the light scene: 8 tyres, no shadows, no glow. */
export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'high';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const forced = new URLSearchParams(window.location.search).get('tier');
  if (forced === 'low' || forced === 'high') return forced;
  const small = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  return small || cores <= 4 || mem <= 4 ? 'low' : 'high';
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** true = still images instead of 3D (reduced motion, ?motion=reduce, or no WebGL). */
export function useStaticMode() {
  const [isStatic, setStatic] = useState(() => {
    if (typeof window === 'undefined') return false;
    const forced = new URLSearchParams(window.location.search).get('motion') === 'reduce';
    return forced || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL();
  });
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStatic((s) => s || mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return [isStatic, () => setStatic(true)] as const;
}
