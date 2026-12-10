/**
 * Small mutable stores shared between the DOM (GSAP/ScrollTrigger) and the
 * render loop. Scroll values are read every frame, so they live in a plain
 * object and never trigger React renders.
 */

export const scroll = {
  /** 0 → 1 while the hero tyre lifts out of the pile. */
  hero: 0,
  /** 0 → 1 across the pinned retreading process (5 steps). */
  process: 0,
};

type Listener = () => void;

function createStore<T extends object>(initial: T) {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch: Partial<T>) {
      state = { ...state, ...patch };
      listeners.forEach((l) => l());
    },
    subscribe(l: Listener) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
  };
}

export type LoadPhase = 'idle' | 'model' | 'physics' | 'ready';

export const loadStore = createStore({
  phase: 'idle' as LoadPhase,
  source: '' as '' | 'glb' | 'procedural',
});

/** Lets the DOM pause the WebGL loop while the band is off screen. */
export const renderControl = {
  setActive: (_active: boolean) => {},
};
