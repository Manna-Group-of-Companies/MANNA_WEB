"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { EffectComposer, DepthOfField, Bloom, Vignette } from "@react-three/postprocessing";
import type { DepthOfFieldEffect } from "postprocessing";
import { ACCENT, BG, CAMERA, PHYSICS, QUALITY } from "@/lib/config";
import { loadStore, renderControl, scroll } from "@/lib/store";
import { loadTyre, type TyreParts } from "@/lib/tyreGeometry";
import type { Tier } from "@/lib/device";
import { TyrePile } from "./TyrePile";
import { HeroTyre, heroWorld } from "./HeroTyre";

const { clamp, smoothstep } = THREE.MathUtils;

export default function Scene({ tier }: { tier: Tier }) {
  const high = tier === "high";
  const [parts, setParts] = useState<TyreParts | null>(null);
  const [started, setStarted] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(orientation: portrait)");
    const update = () => setPortrait(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let alive = true;
    loadStore.set({ phase: "model", progress: 0.15 });
    loadTyre((p) => loadStore.set({ progress: 0.15 + p * 0.6 })).then((tyre) => {
      if (!alive) return;
      loadStore.set({ phase: "physics", progress: 0.8, source: tyre.source });
      setParts(tyre);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Start the drop once the first frame is on screen and the canvas has faded in.
  useEffect(
    () =>
      loadStore.subscribe(() => {
        if (loadStore.get().phase === "ready") setTimeout(() => setStarted(true), 200);
      }),
    [],
  );

  // Adaptive resolution: drop the pixel ratio if the frame rate sags, raise it when there's headroom.
  const maxDpr = high ? QUALITY.maxDprHigh : QUALITY.maxDprLow;
  const [dpr, setDpr] = useState(maxDpr);

  const count = high ? PHYSICS.countHigh : PHYSICS.countLow;

  return (
    <Canvas
      shadows={high}
      dpr={dpr}
      camera={{ fov: CAMERA.fov, position: CAMERA.hero.pos as [number, number, number], near: 0.1, far: 60 }}
      gl={{ antialias: !high, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.2;
      }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, +(d + 0.25).toFixed(2)))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 12, 30]} />

      <Lights shadows={high} />
      <Environment resolution={128} frames={1} environmentIntensity={1.35}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 3]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2} position={[-6, 2, 2]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.2} color="#ff9a55" position={[6, 2, -2]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={1.5} position={[0, 3, -6]} scale={3} />
      </Environment>

      <Floor shadows={high} />

      <Suspense fallback={null}>
        {parts && (
          <Physics gravity={PHYSICS.gravity} paused={!started || captured} timeStep={1 / 60}>
            <TyrePile parts={parts} count={count} shadows={high} portrait={portrait} onCapture={setCaptured} />
            <Ready />
          </Physics>
        )}
        {parts && <HeroTyre parts={parts} portrait={portrait} />}
      </Suspense>

      <CameraRig portrait={portrait} pointer={high} />
      <FrameControl />
      {high && (QUALITY.bloom || QUALITY.depthOfField) && <Effects />}
    </Canvas>
  );
}

function Lights({ shadows }: { shadows: boolean }) {
  return (
    <>
      <hemisphereLight args={["#c9d3ff", "#2a1a10", 0.35]} />
      {/* key */}
      <directionalLight
        position={[4, 9, 6]}
        intensity={4.2}
        color="#fff4ea"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
      {/* cool rim from behind-left */}
      <spotLight position={[-6, 6, -7]} angle={0.6} penumbra={1} intensity={220} color="#b8c8ff" distance={30} decay={2} />
      {/* brand-orange rim from behind-right */}
      <spotLight position={[7, 4, -5]} angle={0.6} penumbra={1} intensity={170} color={ACCENT} distance={30} decay={2} />
      {/* soft fill on the hero position */}
      <pointLight position={[-2.5, 3.5, 6]} intensity={22} distance={16} decay={2} color="#ffffff" />
      {/* warm pool of light on the floor behind the pile */}
      <pointLight position={[0, 0.6, -3]} intensity={10} distance={9} decay={2} color={ACCENT} />
    </>
  );
}

function Floor({ shadows }: { shadows: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (mat.current) mat.current.opacity = 1 - smoothstep(scroll.hero, 0.1, 0.9);
  });
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow={shadows}>
      <circleGeometry args={[30, 64]} />
      <meshStandardMaterial ref={mat} color="#2b2c31" roughness={0.85} metalness={0} transparent />
    </mesh>
  );
}

/** Marks loading complete after the first frame with physics mounted. */
function Ready() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => loadStore.set({ phase: "ready", progress: 1 }));
  });
  return null;
}

/** Hands the DOM a switch to stop rendering once the canvas is fully covered. */
function FrameControl() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    let active = true;
    renderControl.setActive = (a: boolean) => {
      if (a === active) return;
      active = a;
      setFrameloop(a ? "always" : "never");
    };
    return () => {
      renderControl.setActive = () => {};
    };
  }, [setFrameloop]);
  return null;
}

function CameraRig({ portrait, pointer }: { portrait: boolean; pointer: boolean }) {
  const { camera } = useThree();
  const v = useMemo(
    () => ({
      heroPos: new THREE.Vector3(),
      heroLook: new THREE.Vector3(),
      spotPos: new THREE.Vector3(),
      spotLook: new THREE.Vector3(),
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      smoothLook: new THREE.Vector3(...CAMERA.hero.look),
      mouse: new THREE.Vector2(),
    }),
    [],
  );

  useEffect(() => {
    if (!pointer) return;
    const onMove = (e: PointerEvent) => {
      v.mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointer, v]);

  useFrame((_, dt) => {
    const h = clamp(scroll.hero, 0, 1);
    const e = h * h * (3 - 2 * h);
    v.heroPos.fromArray(CAMERA.hero.pos);
    v.heroLook.fromArray(CAMERA.hero.look);
    if (portrait) {
      v.heroPos.z += 3.5;
      v.heroPos.y += 0.6;
    }
    v.spotPos.fromArray(CAMERA.spotlight.pos);
    v.spotLook.fromArray(CAMERA.spotlight.look);
    v.pos.lerpVectors(v.heroPos, v.spotPos, e);
    v.look.lerpVectors(v.heroLook, v.spotLook, e);

    // gentle parallax, damped
    const k = 1 - Math.exp(-dt * 3);
    v.pos.x += v.mouse.x * 0.35 * (1 - e * 0.6);
    v.pos.y += -v.mouse.y * 0.2 * (1 - e * 0.6);
    camera.position.lerp(v.pos, Math.min(1, k * 2.5));
    v.smoothLook.lerp(v.look, Math.min(1, k * 2.5));
    camera.lookAt(v.smoothLook);
  });
  return null;
}

function Effects() {
  const dof = useRef<DepthOfFieldEffect>(null);
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    const d = dof.current;
    if (!d) return;
    // Blur the pile while it is still visible behind the rising tyre, then switch off.
    const h = scroll.hero;
    d.bokehScale = 6 * smoothstep(h, 0.02, 0.35) * (1 - smoothstep(h, 0.75, 0.95));
    // Focus exactly on the hero tyre, in world units, with a band about one tyre deep.
    d.target = null;
    d.cocMaterial.worldFocusDistance = camera.position.distanceTo(heroWorld);
    d.cocMaterial.worldFocusRange = 1.2;
  });
  return (
    <EffectComposer multisampling={QUALITY.depthOfField ? 4 : 2}>
      <>{QUALITY.depthOfField && <DepthOfField ref={dof} worldFocusDistance={7} worldFocusRange={1.2} bokehScale={0} />}</>
      <>{QUALITY.bloom && <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.2} resolutionScale={0.5} />}</>
      <Vignette offset={0.3} darkness={0.55} />
    </EffectComposer>
  );
}
