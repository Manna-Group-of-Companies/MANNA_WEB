/**
 * Every tunable number for the homepage 3D band lives here.
 * Save, and Vite hot-reloads the page.
 */

export const ACCENT = '#ff5a1f'; // Manna orange (--c-brand)
export const TEAL = '#6b7bff'; // cobalt, lightened for the dark band (--c-accent)

/** One colour per retreading step: scanner, sparks, new-tread edge, heat, finish. */
export const STEP_COLORS = ['#8c97ff', '#ff5a1f', '#8c97ff', '#ff5a1f', '#ffb547'] as const;

export const PHYSICS = {
  /** Tyres on desktop / capable devices. */
  countHigh: 25,
  /** Tyres on phones, low-memory or low-core devices. */
  countLow: 8,
  gravity: [0, -18, 0] as [number, number, number],
  /** Bounciness (0 = dead, 1 = superball). */
  restitution: 0.42,
  friction: 0.85,
  /** Raise to make the pile settle sooner. */
  linearDamping: 0.08,
  angularDamping: 0.35,
  /** Lowest spawn height and the gap between tyres (sets the stagger of the drop). */
  spawnBaseY: 7,
  spawnStepY: 0.55,
  /** Random sideways throw and spin at spawn. */
  spawnLinearJitter: 1.6,
  spawnAngularJitter: 6,
  /** Invisible walls that keep the pile in frame (desktop / portrait). */
  pileHalfWidth: 3.4,
  pileHalfWidthPortrait: 1.5,
  pileDepthBack: -1.8,
  pileDepthFront: 1.3,
};

export const SCROLL = {
  /** Scroll distance for the tyre to lift out of the pile, in viewport heights. */
  spotlightVh: 150,
  /** How long the process stays pinned, % of viewport height (100 per step reads well). */
  processPinPercent: 500,
  /** Lenis smooth-scroll inertia: lower = floatier. */
  lenisLerp: 0.085,
};

export const CAMERA = {
  fov: 35,
  hero: { pos: [0, 3.6, 10.5], look: [0, 2.9, 0] },
  spotlight: { pos: [0, 2.8, 7.6], look: [0, 2.65, 0] },
};

/** Where the hero tyre floats, and its offsets in the process section. */
export const HERO_TYRE = {
  target: [0, 2.7, 3.0] as [number, number, number],
  spotlightOffsetDesktop: [0.75, 0, 0] as [number, number, number],
  processOffsetDesktop: [0.95, 0, 0] as [number, number, number],
  processOffsetPortrait: [0, 0.42, 0] as [number, number, number],
  /** Full turns about the axle across the lift / the process. */
  spinTurnsSpotlight: 0.6,
  spinTurnsProcess: 1.6,
};

/** Rendering quality. Lower = smoother on weaker GPUs. */
export const QUALITY = {
  maxDprHigh: 1.5,
  maxDprLow: 1.25,
  /** Soft glow on the coloured accents and curing heat. Cheap. */
  bloom: true,
};
