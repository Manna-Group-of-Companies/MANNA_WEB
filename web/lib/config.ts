/**
 * Every tunable number for the 3D scene lives here.
 * Change these, save, and the dev server hot-reloads.
 */

export const ACCENT = "#F47920"; // Manna brand orange (from the existing favicon)
export const BG = "#1a1b20"; // charcoal (slightly lifted so black rubber reads against it)

export const PHYSICS = {
  /** Tyres on desktop / capable devices. */
  countHigh: 25,
  /** Tyres on phones, low-memory or low-core devices. */
  countLow: 8,
  gravity: [0, -18, 0] as [number, number, number], // stronger than 9.81 reads as "heavy" at this scale
  /** Bounciness of each tyre (0 = dead, 1 = superball). */
  restitution: 0.42,
  friction: 0.85,
  /** Linear / angular damping. Raise to make the pile settle faster. */
  linearDamping: 0.08,
  angularDamping: 0.35,
  /** Lowest spawn height and the vertical gap between tyres (controls the stagger of the drop). */
  spawnBaseY: 7,
  spawnStepY: 0.55,
  /** Random sideways throw and spin given to each tyre at spawn. */
  spawnLinearJitter: 1.6,
  spawnAngularJitter: 6,
  /** Half-width of the invisible box that keeps the pile on screen (desktop / portrait). */
  pileHalfWidth: 3.4,
  pileHalfWidthPortrait: 1.5,
  pileDepthBack: -1.8,
  pileDepthFront: 1.3,
};

export const SCROLL = {
  /** Length of the "spotlight" section that lifts the hero tyre out (in viewport heights). */
  spotlightVh: 160,
  /** How long the process section stays pinned, as a % of viewport height (100 per step reads well). */
  processPinPercent: 500,
  /** Lenis smoothing: lower = floatier. */
  lenisLerp: 0.085,
};

export const CAMERA = {
  fov: 35,
  hero: { pos: [0, 3.6, 10.5], look: [0, 2.9, 0] },
  spotlight: { pos: [0, 2.8, 7.6], look: [0, 2.65, 0] },
};

/** World-space spot the hero tyre floats to, and the offsets used in the process section. */
export const HERO_TYRE = {
  target: [0, 2.7, 3.0] as [number, number, number],
  processOffsetDesktop: [0.95, 0, 0] as [number, number, number],
  processOffsetPortrait: [0, 0.42, 0] as [number, number, number],
  /** Full turns about the axle across the spotlight + process sections. */
  spinTurnsSpotlight: 0.6,
  spinTurnsProcess: 1.6,
};

/** Rendering quality. Lower = smoother on weaker GPUs. */
export const QUALITY = {
  /** Max pixel ratio on capable devices (2 looks sharper but costs ~1.8x the GPU time). */
  maxDprHigh: 1.5,
  maxDprLow: 1.25,
  /** Depth-of-field blur on the pile while the hero tyre lifts. Expensive; off for smoothness. */
  depthOfField: false,
  /** Soft glow on the orange accents and curing heat. Cheap. */
  bloom: true,
};
