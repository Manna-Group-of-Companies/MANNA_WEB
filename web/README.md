# Manna Rubber Products: 3D retreading site

A full-screen, scroll-driven 3D site. 25 tyres drop into a pile with real physics. Scrolling lifts one out, takes it through the five retreading steps, and then hands over to ordinary content sections.

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind v4, React Three Fiber, drei, Rapier, @react-three/postprocessing, GSAP + ScrollTrigger, Lenis.

This folder sits beside the existing `client/` (Vite) and `server/` (Express) apps and doesn't change them.

## Run it

**Easiest (Windows):** double-click `start-site.bat` in the `MANNA_WEB` folder. The first time, it installs everything. Then it starts the API and this site together and opens http://localhost:3000 when it's ready. Keep the window open; close it to stop.

From a terminal in `MANNA_WEB`, the same thing:

```bash
npm install --prefix server && npm install --prefix web   # first time only
npm run dev:3d                                            # API on :4000 + 3D site on :3000
```

Just this site, without the API (the contact form then only logs to the terminal):

```bash
cd web
npm install
npm run dev          # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

Useful URL switches for testing:

| URL | Effect |
| --- | --- |
| `/?tier=low` | Force the phone / low-end scene (8 tyres, no shadows, no blur) |
| `/?tier=high` | Force the full scene on any device |
| `/?motion=reduce` | Preview the `prefers-reduced-motion` static version |

## Project structure

```
web/
├─ app/
│  ├─ layout.tsx              metadata, fonts, noscript loader escape
│  ├─ page.tsx                section order
│  ├─ globals.css             Tailwind theme (charcoal + #F47920), buttons, Lenis CSS
│  └─ api/contact/route.ts    validates the enquiry form, forwards it (see "Contact form")
├─ components/
│  ├─ Mode.tsx                "3d" vs "static" (prefers-reduced-motion)
│  ├─ Loader.tsx              loading screen with real progress
│  ├─ ScrollDirector.tsx      Lenis + the ScrollTriggers that feed the 3D scene
│  ├─ Header.tsx
│  ├─ three/
│  │  ├─ Experience.tsx       lazy-loads the canvas (own JS chunk), WebGL check, error fallback
│  │  ├─ Scene.tsx            Canvas, lights, environment, camera rig, post effects
│  │  ├─ TyrePile.tsx         Rapier physics + one InstancedMesh for the whole pile
│  │  └─ HeroTyre.tsx         the lifted tyre and all five process effects (+ sparks)
│  └─ sections/               Hero, Spotlight, Process, Products, WhyUs, Contact, Footer
├─ lib/
│  ├─ config.ts               ★ every physics / camera / scroll number you'll want to tune
│  ├─ content.ts              ★ all the copy (from legacy-site-content.md)
│  ├─ tyreGeometry.ts         GLB loading, normalising, procedural fallback tyre
│  ├─ materials.ts            rubber materials + shader hooks for the process steps
│  ├─ store.ts                scroll values shared between GSAP and the render loop
│  ├─ device.ts               device tier + reduced-motion detection
│  └─ useReveal.ts            GSAP fade/slide-in for sections 4–6
├─ model-src/
│  ├─ tyre.sculta             the tyre model as a Sculta script (source of truth)
│  └─ tyre_raw.glb            uncompressed export (329 KB)
└─ public/
   ├─ models/tyre.glb         Draco-compressed tyre (38 KB), loaded by the site
   ├─ draco/                  self-hosted Draco decoder (no CDN dependency)
   ├─ fallback/               hero.jpg + tyre.jpg stills for reduced motion
   ├─ images/                 product card images (copied from client/public/capabilities)
   └─ brand/                  Manna logos (copied from client/public/brand)
```

## The tyre model

`public/models/tyre.glb` was generated with [Sculta](https://github.com/wrong-nebula/sculta) from `model-src/tyre.sculta`. It's a truck tyre with **three named meshes**, which the retreading animation needs:

| Mesh name | What it is | Used for |
| --- | --- | --- |
| `casing` | sidewalls and carcass | always visible; the crown turns "buffed" brown in step 2 |
| `worn` | bald tread band | the pile's worn tyres; inspected in step 1, buffed off in step 2 |
| `tread` | new tread with grooves and lugs | the pile's good tyres; wraps on in step 3 |

### Swapping in your own GLB

1. Export from Blender (or anything else) as `.glb`. Any scale, any up-axis: the loader finds the axle as the thinnest dimension, centres the model and scales it to 1 unit across.
2. **For the full process animation**, name the three meshes `casing`, `tread` and `worn`. Names only need to *contain* those words, case-insensitive.
   **A single-mesh GLB also works**: it's used as the finished tyre, and steps 1–2 use a procedural bare casing and worn band.
3. Compress and drop it in:
   ```bash
   npx gltf-transform draco my-tyre.glb public/models/tyre.glb
   ```
4. Reload. The browser console logs `[tyre] using procedural placeholder: …` if the file is missing or broken. The site still works, with a procedural tyre built from lathe geometry.

Physics uses a cylinder collider sized from the model automatically, so nothing else needs changing.

### Rebuilding the Sculta model

Edit `model-src/tyre.sculta`, then:

```bash
# one-time: build the Sculta CLI (needs Rust) and put it on your PATH
git clone https://github.com/wrong-nebula/sculta && cd sculta && cargo build --release -p sculta-cli
# then, from web/
npm run model:build      # sculta → model-src/tyre_raw.glb → Draco → public/models/tyre.glb
```

Or skip Rust with the WASM build: `npx -y sculta-3d eval --strict --scene --out model-src/tyre_raw.glb < model-src/tyre.sculta`, then `npm run model:compress`.

## Tuning

Everything lives in `lib/config.ts` and hot-reloads in `npm run dev`.

### Physics (`PHYSICS`)

| Setting | Default | What it does |
| --- | --- | --- |
| `countHigh` / `countLow` | 25 / 8 | tyres on desktop / phones and low-end devices |
| `gravity` | `[0,-18,0]` | stronger than real gravity reads as "heavy" at this scale |
| `restitution` | 0.42 | bounce. 0.6+ gets lively, 0.2 thuds |
| `friction` | 0.85 | lower lets tyres slide and roll further |
| `linearDamping`, `angularDamping` | 0.08, 0.35 | raise them to make the pile settle sooner |
| `spawnBaseY`, `spawnStepY` | 7, 0.55 | drop height and the gap between tyres. A bigger step gives a longer, more staggered rain |
| `spawnLinearJitter`, `spawnAngularJitter` | 1.6, 6 | random sideways throw and spin. More spin gives more rolling |
| `pileHalfWidth` (+ `Portrait`) | 3.4 / 1.5 | invisible walls that keep the pile in frame |

The pile is seeded (`mulberry32(42)` in `TyrePile.tsx`), so every visit gets the same layout. Change the seed for a different one. `WORN_SHARE` in the same file sets how many tyres are worn (0.6). The lifted tyre is always a worn one.

### Scroll timing (`SCROLL`, `HERO_TYRE`, `CAMERA`)

| Setting | Default | What it does |
| --- | --- | --- |
| `SCROLL.spotlightVh` | 160 | scroll distance (in viewport heights) for the tyre to lift out of the pile |
| `SCROLL.processPinPercent` | 500 | how long the process stays pinned. 100 per step; raise it to slow the steps down |
| `SCROLL.lenisLerp` | 0.1 | smooth-scroll inertia. Lower is floatier |
| `HERO_TYRE.target` | `[0, 2.7, 3]` | where the lifted tyre floats |
| `HERO_TYRE.processOffsetDesktop` | `[0.95, 0, 0]` | pushes it right so the copy has room on the left |
| `HERO_TYRE.spinTurns*` | 0.6 / 1.6 | turns about the axle during the lift / process |
| `CAMERA.hero`, `CAMERA.spotlight` | | camera position and look-at for each phase |

When each effect fires inside the process section is set in `HeroTyre.tsx`, on a 0–5 "step clock" (`s`). For example, `bell(s, 3.0, 4.05)` is the curing glow. Shift those numbers to retime individual effects.

## Performance notes

- **One draw call per material for the whole pile.** `InstancedMesh` with a 3-group geometry (casing / worn / tread). Per-instance attributes choose worn or new tread and hide the lifted tyre, so nothing is re-uploaded.
- **Draco GLB** (329 KB → 38 KB) with the decoder self-hosted in `/public/draco`.
- **Lazy canvas.** three.js, Rapier and postprocessing load in a separate chunk after the page shell renders, and only when motion is allowed.
- **Pixel ratio** is capped at 2 (1.5 on low tier).
- **Low tier** (phones, ≤4 CPU cores or ≤4 GB RAM): 8 tyres, no shadows, no depth-of-field, bloom or vignette.
- **Rendering stops** once the products section covers the canvas (`frameloop="never"`) and restarts when you scroll back.
- **Physics pauses** once the hero tyre is lifted. The pile is settled by then.
- **`prefers-reduced-motion`**: no WebGL at all. Static images, a plain process list, no smooth scroll, no pinning. Same if WebGL is unavailable or the scene throws.

## Contact form

`POST /api/contact` validates name, company, email, phone, reason and message, and has a honeypot field. It then forwards the enquiry to the first of these that is set (copy `.env.example` to `.env.local`):

- `CONTACT_WEBHOOK_URL`: receives the full JSON enquiry (Zapier, Make, n8n, Slack, your own endpoint).
- `LEADS_API_URL`, e.g. `http://localhost:4000`: posts to the existing Express API's `/api/leads`. The API stores the full enquiry (under `details`) in `server/data/leads.jsonl`, with `source: "3d-site-contact"`. `start-site.bat` and `npm run dev:3d` set this for you.

  In production, the API's rate limit (5 per IP per 10 minutes) sees every enquiry as coming from the Next.js server's own address. Raise that limit or key it on a forwarded IP before going live.

If neither is set, enquiries print to the terminal in `npm run dev`. In production the form shows an error asking people to call or email, so no enquiry is lost silently.

## Content

All copy is in `lib/content.ts`. Contact details, product names, tread pattern count and export countries come from `../legacy-site-content.md`. The product card images are the tread-texture images already used by `client/`. Swap in real product photos at the same paths whenever you have them.
