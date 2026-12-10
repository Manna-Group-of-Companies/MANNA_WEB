import * as THREE from "three";

/**
 * Rubber materials. No textures: the model has no UVs and rubber reads well from
 * geometry + a soft environment + sheen. Everything here is cheap to compile.
 */

export const COLORS = {
  rubber: new THREE.Color("#232428"),
  tread: new THREE.Color("#1c1d21"),
  worn: new THREE.Color("#4a443d"),
  buffed: new THREE.Color("#7a604c"),
  heat: new THREE.Color("#ff4d0d"),
};

// ---------------------------------------------------------------------------
// Pile: per-instance attributes hide the lifted tyre and pick worn vs new tread
// ---------------------------------------------------------------------------

type PileRole = "casing" | "worn" | "tread";

/**
 * aHide = 1 collapses the whole instance (the tyre we lifted out).
 * aWorn = 1 shows the worn band, 0 shows the new tread band.
 */
function patchPile(mat: THREE.Material, role: PileRole) {
  mat.onBeforeCompile = (shader) => {
    const hide =
      role === "casing"
        ? "aHide"
        : role === "worn"
          ? "max(aHide, 1.0 - aWorn)"
          : "max(aHide, aWorn)";
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aHide;\nattribute float aWorn;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\ntransformed *= 1.0 - step(0.5, ${hide});`);
  };
  mat.customProgramCacheKey = () => `pile-${role}`;
  return mat;
}

export function createPileMaterials() {
  const common = { transparent: true, opacity: 1, envMapIntensity: 1.3 };
  const casing = patchPile(
    new THREE.MeshStandardMaterial({ color: COLORS.rubber, roughness: 0.78, metalness: 0, ...common }),
    "casing",
  );
  const worn = patchPile(
    new THREE.MeshStandardMaterial({ color: COLORS.worn, roughness: 0.95, metalness: 0, ...common }),
    "worn",
  );
  const tread = patchPile(
    new THREE.MeshStandardMaterial({ color: COLORS.tread, roughness: 0.62, metalness: 0, ...common }),
    "tread",
  );
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aHide;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed *= 1.0 - step(0.5, aHide);");
  };
  depth.customProgramCacheKey = () => "pile-depth";
  return { list: [casing, worn, tread], depth };
}

// ---------------------------------------------------------------------------
// Hero tyre: physical materials with a few shader hooks for the process steps
// ---------------------------------------------------------------------------

export type HeroUniforms = {
  uBuff: { value: number }; // 0..1 crown turns buffed brown
  uReveal: { value: number }; // 0..1 how far round the new tread has been laid
  uEdge: { value: THREE.Color }; // glow colour at the leading edge of the new tread
};

export function createHeroMaterials(accent: string) {
  const uniforms: HeroUniforms = {
    uBuff: { value: 0 },
    uReveal: { value: 1 },
    uEdge: { value: new THREE.Color(accent) },
  };

  const base = {
    roughness: 0.8,
    metalness: 0,
    sheen: 0.35,
    sheenRoughness: 0.8,
    sheenColor: new THREE.Color("#5a5d66"),
    envMapIntensity: 1.6,
  };

  const casing = new THREE.MeshPhysicalMaterial({ color: COLORS.rubber, ...base });
  casing.onBeforeCompile = (shader) => {
    shader.uniforms.uBuff = uniforms.uBuff;
    shader.uniforms.uBuffColor = { value: COLORS.buffed };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;\nuniform float uBuff;\nuniform vec3 uBuffColor;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float crown = smoothstep(0.452, 0.462, length(vObj.xz));
        diffuseColor.rgb = mix(diffuseColor.rgb, uBuffColor, uBuff * crown);`,
      );
  };
  casing.customProgramCacheKey = () => "hero-casing";

  const worn = new THREE.MeshPhysicalMaterial({
    ...base,
    color: COLORS.worn,
    roughness: 0.95,
    transparent: true,
  });

  const tread = new THREE.MeshPhysicalMaterial({ ...base, color: COLORS.tread, roughness: 0.62 });
  tread.onBeforeCompile = (shader) => {
    shader.uniforms.uReveal = uniforms.uReveal;
    shader.uniforms.uEdge = uniforms.uEdge;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;\nuniform float uReveal;\nuniform vec3 uEdge;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float ang = atan(vObj.z, vObj.x) / 6.2831853 + 0.5;
        if (ang > uReveal) discard;
        float edge = (1.0 - smoothstep(0.0, 0.035, uReveal - ang)) * (1.0 - step(0.999, uReveal));
        totalEmissiveRadiance += uEdge * edge * 2.5;`,
      );
  };
  tread.customProgramCacheKey = () => "hero-tread";

  return { casing, worn, tread, uniforms };
}
