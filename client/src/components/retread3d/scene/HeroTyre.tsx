import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { TyreParts } from "../tyreGeometry";
import { createHeroMaterials } from "../materials";
import { HERO_TYRE, STEP_COLORS } from "../config";
import { scroll } from "../store";
import { heroLink } from "./TyrePile";

const { clamp, smoothstep, lerp } = THREE.MathUtils;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 → 1 → 0 across [a, b], flat-topped. */
const bell = (t: number, a: number, b: number, edge = 0.2) =>
  smoothstep(t, a, a + (b - a) * edge) * (1 - smoothstep(t, b - (b - a) * edge, b));

/** World position of the tyre, exported so the camera and depth-of-field can follow it. */
export const heroWorld = new THREE.Vector3(...HERO_TYRE.target);

// Axle (local +Y) → facing the camera (+Z)
const FACE = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
const Y = new THREE.Vector3(0, 1, 0);

export function HeroTyre({ parts, portrait }: { parts: TyreParts; portrait: boolean }) {
  const root = useRef<THREE.Group>(null); // position + facing (no spin)
  const spin = useRef<THREE.Group>(null); // spins about the axle
  const worn = useRef<THREE.Mesh>(null);
  const scanner = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const stripes = useRef<THREE.Group>(null);
  const rasp = useRef<THREE.Group>(null);
  const raspWheel = useRef<THREE.Mesh>(null);

  const mats = useMemo(() => createHeroMaterials(STEP_COLORS[2]), []);
  useEffect(
    () => () => {
      mats.casing.dispose();
      mats.tread.dispose();
      mats.worn.dispose();
    },
    [mats],
  );

  const tmp = useMemo(
    () => ({
      target: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      qYaw: new THREE.Quaternion(),
      qTilt: new THREE.Quaternion(),
      qSpin: new THREE.Quaternion(),
    }),
    [],
  );

  useFrame((state, dt) => {
    const g = root.current;
    if (!g || !spin.current) return;
    if (!heroLink.captured) {
      g.visible = false;
      return;
    }
    g.visible = true;

    const h = ease(clamp(scroll.hero, 0, 1));
    const p = clamp(scroll.process, 0, 1);
    const s = p * 5; // step clock 0..5
    const t = state.clock.elapsedTime;

    // ---- position: pile → spotlight → process side --------------------------
    // Desktop: drift right during the lift so the copy on the left stays clear, then settle at the process offset.
    tmp.offset.fromArray(portrait ? HERO_TYRE.processOffsetPortrait : HERO_TYRE.processOffsetDesktop);
    tmp.offset.multiplyScalar(smoothstep(s, 0, 0.5));
    if (!portrait) {
      tmp.target.fromArray(HERO_TYRE.spotlightOffsetDesktop).multiplyScalar(1 - smoothstep(s, 0, 0.5));
      tmp.offset.add(tmp.target);
    }
    tmp.target.fromArray(HERO_TYRE.target).add(tmp.offset);
    g.position.lerpVectors(heroLink.position, tmp.target, h);
    g.position.y += Math.sin(h * Math.PI) * 0.7 + Math.sin(t * 0.8) * 0.02 * h; // lift arc + idle float
    heroWorld.copy(g.position);

    // ---- orientation ----------------------------------------------------------
    // 3/4 view through steps 1–4 so the tread is visible, back to face-on for the finish.
    const threeQuarter = smoothstep(s, 0, 0.6) * (1 - smoothstep(s, 4.1, 4.8));
    const yaw = lerp(-0.12, portrait ? -0.75 : -0.95, threeQuarter);
    tmp.qYaw.setFromAxisAngle(Y, yaw * h);
    tmp.qTilt.setFromEuler(new THREE.Euler(-0.08 * h, 0, 0));
    tmp.q.copy(tmp.qYaw).multiply(tmp.qTilt).multiply(FACE);
    g.quaternion.slerpQuaternions(heroLink.quaternion, tmp.q, h);

    const turns = HERO_TYRE.spinTurnsSpotlight * h + HERO_TYRE.spinTurnsProcess * p;
    tmp.qSpin.setFromAxisAngle(Y, turns * Math.PI * 2 + t * 0.06 * h);
    spin.current.quaternion.copy(tmp.qSpin);

    // ---- process steps ------------------------------------------------------
    // 1 Inspection: scanner ring sweeps across the worn tread
    const inspect = bell(s, 0.1, 1.15);
    if (scanner.current) {
      scanner.current.visible = inspect > 0.01;
      scanner.current.position.y = Math.sin(clamp(s, 0, 1.2) * Math.PI * 3) * parts.halfWidth * 0.85;
      (scanner.current.material as THREE.MeshBasicMaterial).opacity = inspect;
    }

    // 2 Buffing: rasp comes in, worn band shrinks away, crown turns buffed brown
    const buff = smoothstep(s, 1.1, 1.9);
    const raspIn = bell(s, 0.95, 2.05, 0.18);
    if (worn.current) {
      const k = lerp(1, 0.955, buff);
      worn.current.scale.set(k, 1, k);
      mats.worn.opacity = 1 - smoothstep(buff, 0.6, 1);
      worn.current.visible = mats.worn.opacity > 0.01;
    }
    mats.uniforms.uBuff.value = buff * (1 - smoothstep(s, 2.9, 3.0));
    if (rasp.current && raspWheel.current) {
      rasp.current.visible = raspIn > 0.01;
      // local -Z is world-up once the axle faces the camera
      rasp.current.position.set(0, 0, -(parts.radius + 0.17 + (1 - raspIn) * 0.9));
      raspWheel.current.rotation.y -= dt * 30;
    }
    sparkState.intensity = raspIn * (buff > 0 && buff < 1 ? 1 : 0.25);
    sparkState.origin.set(0, 0, -parts.radius).applyQuaternion(g.quaternion).add(g.position);
    sparkState.tangent.set(1, 0, 0).applyQuaternion(g.quaternion);
    sparkState.axle.set(0, 1, 0).applyQuaternion(g.quaternion);

    // 3 New rubber: tread is laid on around the crown with a glowing leading edge
    mats.uniforms.uReveal.value = s < 2 ? 0 : smoothstep(s, 2.05, 2.95);

    // 4 Curing: heat glow, mould shell
    const heat = bell(s, 3.0, 4.05, 0.3);
    const pulse = heat * (0.85 + 0.15 * Math.sin(t * 4));
    mats.casing.emissive.set(STEP_COLORS[3]).multiplyScalar(pulse * 0.06);
    mats.tread.emissive.set(STEP_COLORS[3]).multiplyScalar(pulse * 0.2);
    if (shell.current) {
      shell.current.visible = heat > 0.01;
      (shell.current.material as THREE.MeshBasicMaterial).opacity = heat * 0.07;
      const sc = 1 + (1 - heat) * 0.15;
      shell.current.scale.set(sc, 1, sc);
    }

    // 5 Finished: glossier rubber, accent sidewall stripes
    const done = smoothstep(s, 4.1, 4.8);
    mats.tread.roughness = lerp(0.62, 0.42, done);
    mats.tread.clearcoat = 0.25 * done;
    mats.casing.roughness = lerp(0.8, 0.55, done);
    if (stripes.current) {
      stripes.current.visible = done > 0.01;
      stripes.current.scale.setScalar(lerp(0.6, 1, done));
      stripes.current.children.forEach((c) => {
        ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = done;
      });
    }

  });

  const r = parts.radius;
  const hw = parts.halfWidth;

  return (
    <>
      <group ref={root} visible={false}>
        <group ref={spin}>
          <mesh geometry={parts.casing} material={mats.casing} />
          <mesh ref={worn} geometry={parts.worn} material={mats.worn} />
          <mesh geometry={parts.tread} material={mats.tread} />
          <group ref={stripes} visible={false}>
            {[1, -1].map((side) => (
              <mesh key={side} position={[0, side * hw * 0.99, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r * 0.79, 0.006, 8, 128]} />
                <meshBasicMaterial color={STEP_COLORS[4]} transparent toneMapped={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Inspection scanner ring (does not spin) */}
        <mesh ref={scanner} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <torusGeometry args={[r * 1.045, 0.005, 8, 160]} />
          <meshBasicMaterial color={STEP_COLORS[0]} transparent toneMapped={false} depthWrite={false} />
        </mesh>

        {/* Curing mould glow */}
        <mesh ref={shell} visible={false}>
          <cylinderGeometry args={[r * 1.12, r * 1.12, hw * 2.4, 96, 1, true]} />
          <meshBasicMaterial
            color={STEP_COLORS[3]}
            transparent
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Buffing rasp: sits on top of the crown, axle parallel to the tyre's */}
        <group ref={rasp} visible={false}>
          <mesh ref={raspWheel}>
            <cylinderGeometry args={[0.16, 0.16, hw * 2.2, 48]} />
            <meshStandardMaterial color="#8a8f98" metalness={0.9} roughness={0.35} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.03, 0.03, hw * 3.2, 16]} />
            <meshStandardMaterial color="#2a2c30" metalness={0.8} roughness={0.4} />
          </mesh>
        </group>
      </group>
      <Sparks />
    </>
  );
}

// ---------------------------------------------------------------------------
// Buffing sparks: one Points draw call, all motion in the vertex shader
// ---------------------------------------------------------------------------

const sparkState = {
  intensity: 0,
  origin: new THREE.Vector3(),
  tangent: new THREE.Vector3(1, 0, 0),
  axle: new THREE.Vector3(0, 0, 1),
};

const SPARKS = 260;

function Sparks() {
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const seeds = new Float32Array(SPARKS * 3);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    g.setAttribute("seed", new THREE.BufferAttribute(seeds, 3));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uOrigin: { value: new THREE.Vector3() },
        uTangent: { value: new THREE.Vector3(1, 0, 0) },
        uAxle: { value: new THREE.Vector3(0, 0, 1) },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color(STEP_COLORS[1]) },
      },
      vertexShader: /* glsl */ `
        attribute vec3 seed;
        uniform float uTime, uIntensity, uPixelRatio;
        uniform vec3 uOrigin, uTangent, uAxle;
        varying float vLife;
        void main() {
          float life = fract(uTime * (0.9 + seed.x * 0.8) + seed.y);
          vec3 up = vec3(0.0, 1.0, 0.0);
          vec3 dir = normalize(uTangent * (1.0 + seed.z) + up * (seed.x * 0.9 - 0.1) + uAxle * (seed.y - 0.5) * 1.2);
          float speed = 1.6 + seed.z * 2.2;
          vec3 p = uOrigin + dir * speed * life * 0.55 + vec3(0.0, -2.6, 0.0) * life * life * 0.3;
          vLife = life;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.0 - life) * (3.0 + seed.z * 5.0) * uPixelRatio * uIntensity * (3.0 / -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform vec3 uColor;
        varying float vLife;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * (1.0 - vLife) * uIntensity;
          vec3 c = mix(vec3(1.0, 0.95, 0.8), uColor, vLife);
          gl_FragColor = vec4(c * 2.0, a);
        }`,
    });
    return { geometry: g, material: m };
  }, []);

  const points = useRef<THREE.Points>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  useFrame((state) => {
    const u = material.uniforms as Record<
      'uTime' | 'uIntensity' | 'uOrigin' | 'uTangent' | 'uAxle' | 'uPixelRatio',
      THREE.IUniform
    >;
    u.uTime.value = state.clock.elapsedTime;
    u.uIntensity.value = sparkState.intensity;
    u.uOrigin.value.copy(sparkState.origin);
    u.uTangent.value.copy(sparkState.tangent);
    u.uAxle.value.copy(sparkState.axle);
    u.uPixelRatio.value = dpr;
    if (points.current) points.current.visible = sparkState.intensity > 0.01;
  });

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} visible={false} />;
}
