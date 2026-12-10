import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A tyre is three meshes so the retreading animation can swap them:
 *   casing – sidewalls + carcass (always visible)
 *   tread  – the new, deep-grooved tread band
 *   worn   – the old, bald tread band (shown at inspection, buffed off)
 *
 * All geometry is normalised to: axle along +Y, centred at the origin,
 * outer diameter = 1 world unit.
 */
export type TyreParts = {
  casing: THREE.BufferGeometry;
  tread: THREE.BufferGeometry;
  worn: THREE.BufferGeometry;
  /** casing + worn + tread merged as groups 0/1/2, for the instanced pile. */
  pile: THREE.BufferGeometry;
  radius: number;
  halfWidth: number;
  source: "glb" | "procedural";
};

export const MODEL_URL = "/models/tyre.glb";
const CREASE = Math.PI / 5; // keep groove edges sharp, smooth the round surfaces

// ---------------------------------------------------------------------------
// Procedural fallback (used when /public/models/tyre.glb is missing or broken)
// ---------------------------------------------------------------------------

function lathe(profile: [number, number][], segs = 96) {
  // LatheGeometry revolves around Y, which is exactly our axle convention.
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  pts.push(pts[0]!.clone()); // close the ring profile
  return new THREE.LatheGeometry(pts, segs);
}

function proceduralParts() {
  const casing = lathe([
    [0.3, 0.115], [0.33, 0.135], [0.4, 0.15], [0.445, 0.15], [0.468, 0.14],
    [0.468, -0.14], [0.445, -0.15], [0.4, -0.15], [0.33, -0.135], [0.3, -0.115],
  ]);

  // Tread = a thin base band with raised lug blocks: the gaps between blocks read as grooves.
  const base = lathe([[0.466, 0.128], [0.484, 0.124], [0.486, 0.11], [0.486, -0.11], [0.484, -0.124], [0.466, -0.128]]);
  const lugs: THREE.BufferGeometry[] = [base.toNonIndexed()];
  const N = 36;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < N; i++) {
      const a = ((i + row * 0.5) / N) * Math.PI * 2;
      const block = new THREE.BoxGeometry(0.016, 0.085, 0.062).toNonIndexed();
      const m = new THREE.Matrix4()
        .makeRotationY(-a)
        .multiply(new THREE.Matrix4().makeTranslation(0.493, row ? 0.062 : -0.062, 0))
        .multiply(new THREE.Matrix4().makeRotationX(row ? -0.35 : 0.35));
      block.applyMatrix4(m);
      lugs.push(block);
    }
  }
  const tread = mergeGeometries(lugs.map(stripToPosition), false)!;

  const worn = lathe([[0.466, 0.126], [0.48, 0.122], [0.484, 0.11], [0.484, -0.11], [0.48, -0.122], [0.466, -0.126]]);
  return { casing, tread, worn };
}

function stripToPosition(g: THREE.BufferGeometry) {
  const out = new THREE.BufferGeometry();
  const src = g.index ? g.toNonIndexed() : g;
  out.setAttribute("position", src.getAttribute("position"));
  return out;
}

// ---------------------------------------------------------------------------
// GLB loading + normalisation
// ---------------------------------------------------------------------------

function geometryFrom(obj: THREE.Object3D) {
  obj.updateWorldMatrix(true, true);
  const geos: THREE.BufferGeometry[] = [];
  obj.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      const g = mesh.geometry.clone();
      g.applyMatrix4(mesh.matrixWorld);
      geos.push(stripToPosition(g));
    }
  });
  if (!geos.length) return null;
  return geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
}

function findPart(root: THREE.Object3D, name: string) {
  let found: THREE.Object3D | null = null;
  root.traverse((o) => {
    if (!found && o.name.toLowerCase().includes(name)) found = o;
  });
  return found as THREE.Object3D | null;
}

/** Rotate so the thinnest bounding-box axis (the axle) is Y, centre, scale to diameter 1. */
function normalise(geos: THREE.BufferGeometry[]) {
  const box = new THREE.Box3();
  geos.forEach((g) => {
    g.computeBoundingBox();
    box.union(g.boundingBox!);
  });
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const m = new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z);

  const axle = size.x < size.y && size.x < size.z ? "x" : size.z < size.y ? "z" : "y";
  const rot = new THREE.Matrix4();
  if (axle === "x") rot.makeRotationZ(Math.PI / 2);
  if (axle === "z") rot.makeRotationX(Math.PI / 2);
  const diameter = Math.max(size.x, size.y, size.z);
  const s = 1 / diameter;
  const final = new THREE.Matrix4().makeScale(s, s, s).multiply(rot).multiply(m);
  geos.forEach((g) => g.applyMatrix4(final));
  const axleSize = axle === "x" ? size.x : axle === "y" ? size.y : size.z;
  return { radius: 0.5, halfWidth: (axleSize * s) / 2 };
}

function finish(
  raw: { casing: THREE.BufferGeometry; tread: THREE.BufferGeometry; worn: THREE.BufferGeometry },
  source: TyreParts["source"],
  dims?: { radius: number; halfWidth: number },
): TyreParts {
  const d = dims ?? normalise([raw.casing, raw.tread, raw.worn]);
  const casing = toCreasedNormals(raw.casing, CREASE);
  const tread = toCreasedNormals(raw.tread, CREASE);
  const worn = toCreasedNormals(raw.worn, CREASE);
  const pile = mergeGeometries([casing, worn, tread], true)!; // groups: 0 casing, 1 worn, 2 tread
  [casing, tread, worn, pile].forEach((g) => {
    g.computeBoundingSphere();
    g.computeBoundingBox();
  });
  return { casing, tread, worn, pile, ...d, source };
}

export function buildProceduralTyre(): TyreParts {
  return finish(proceduralParts(), "procedural");
}

/**
 * Loads /models/tyre.glb (Draco ok). Named meshes "casing", "tread", "worn" are used
 * when present; a single-mesh GLB becomes the casing+tread and gets procedural
 * worn tread for the process animation. Any failure falls back to the procedural tyre.
 */
export async function loadTyre(onProgress?: (p: number) => void): Promise<TyreParts> {
  try {
    const head = await fetch(MODEL_URL, { method: "HEAD" });
    if (!head.ok) throw new Error(`${MODEL_URL} → ${head.status}`);

    const draco = new DRACOLoader().setDecoderPath("/draco/");
    const loader = new GLTFLoader().setDRACOLoader(draco);
    const gltf = await loader.loadAsync(MODEL_URL, (e) => {
      if (e.total) onProgress?.(e.loaded / e.total);
    });
    draco.dispose();

    const root = gltf.scene;
    const casingObj = findPart(root, "casing");
    const treadObj = findPart(root, "tread");
    const wornObj = findPart(root, "worn");

    if (casingObj && treadObj) {
      const casing = geometryFrom(casingObj)!;
      const tread = geometryFrom(treadObj)!;
      const worn = wornObj ? geometryFrom(wornObj)! : proceduralParts().worn;
      if (!wornObj) {
        // keep the procedural worn band out of the normalisation box
        const dims = normalise([casing, tread]);
        return finish({ casing, tread, worn }, "glb", dims);
      }
      return finish({ casing, tread, worn }, "glb");
    }

    // Single-mesh model: the whole GLB is the finished tyre. It plays the "tread" role,
    // so step 3 sweeps the real model on over a procedural bare casing.
    const whole = geometryFrom(root);
    if (!whole) throw new Error("GLB has no meshes");
    const dims = normalise([whole]);
    const p = proceduralParts();
    return finish({ casing: p.casing, tread: whole, worn: p.worn }, "glb", dims);
  } catch (err) {
    console.info("[tyre] using procedural placeholder:", (err as Error).message);
    return buildProceduralTyre();
  }
}
