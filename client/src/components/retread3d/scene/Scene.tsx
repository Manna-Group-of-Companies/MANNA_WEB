import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { ACCENT, CAMERA, PHYSICS, QUALITY, TEAL } from '../config';
import { loadStore, renderControl, scroll } from '../store';
import { loadTyre, type TyreParts } from '../tyreGeometry';
import type { Tier } from '../device';
import { TyrePile } from './TyrePile';
import { HeroTyre } from './HeroTyre';

const { clamp, smoothstep } = THREE.MathUtils;

/** The canvas is transparent: the band's CSS gradient glow shows through behind the tyres. */
export default function Scene({ tier }: { tier: Tier }) {
  const high = tier === 'high';
  const [parts, setParts] = useState<TyreParts | null>(null);
  const [started, setStarted] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const maxDpr = high ? QUALITY.maxDprHigh : QUALITY.maxDprLow;
  const [dpr, setDpr] = useState(maxDpr);

  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const update = () => setPortrait(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let alive = true;
    loadStore.set({ phase: 'model' });
    loadTyre().then((tyre) => {
      if (!alive) return;
      loadStore.set({ phase: 'physics', source: tyre.source });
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
        if (loadStore.get().phase === 'ready') window.setTimeout(() => setStarted(true), 200);
      }),
    [],
  );

  const count = high ? PHYSICS.countHigh : PHYSICS.countLow;

  return (
    <Canvas
      shadows={high}
      dpr={dpr}
      camera={{ fov: CAMERA.fov, position: CAMERA.hero.pos as [number, number, number], near: 0.1, far: 60 }}
      gl={{ antialias: !high, alpha: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.2;
      }}
    >
      {/* Adaptive resolution: lower the pixel ratio if the frame rate sags. */}
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, +(d + 0.25).toFixed(2)))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />

      <Lights shadows={high} />
      <Environment resolution={128} frames={1} environmentIntensity={1.35}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 3]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.2} color={TEAL} position={[-6, 2, 2]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.4} color="#ff9a55" position={[6, 2, -2]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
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
      {high && QUALITY.bloom && (
        <EffectComposer multisampling={2}>
          <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.8} luminanceSmoothing={0.2} resolutionScale={0.5} />
          <Vignette offset={0.35} darkness={0.4} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

function Lights({ shadows }: { shadows: boolean }) {
  return (
    <>
      <hemisphereLight args={['#dde2ff', '#2a1a10', 0.4]} />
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
      {/* teal rim from behind-left (the site's accent) */}
      <spotLight position={[-6, 6, -7]} angle={0.6} penumbra={1} intensity={240} color={TEAL} distance={30} decay={2} />
      {/* Manna-orange rim from behind-right */}
      <spotLight position={[7, 4, -5]} angle={0.6} penumbra={1} intensity={190} color={ACCENT} distance={30} decay={2} />
      {/* soft fill on the hero position */}
      <pointLight position={[-2.5, 3.5, 6]} intensity={22} distance={16} decay={2} color="#ffffff" />
      {/* warm pool of light on the floor behind the pile */}
      <pointLight position={[0, 0.6, -3]} intensity={12} distance={9} decay={2} color={ACCENT} />
    </>
  );
}

/** Floor that fades to transparent at its edge, so it melts into the page's gradient. */
function Floor({ shadows }: { shadows: boolean }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const alphaMap = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, '#fff');
    grad.addColorStop(0.45, '#fff');
    grad.addColorStop(1, '#000');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => alphaMap.dispose(), [alphaMap]);
  useFrame(() => {
    if (mat.current) mat.current.opacity = 1 - smoothstep(scroll.hero, 0.1, 0.9);
  });
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow={shadows}>
      <circleGeometry args={[16, 64]} />
      <meshStandardMaterial
        ref={mat}
        color="#1c1b1a"
        roughness={0.85}
        metalness={0}
        transparent
        alphaMap={alphaMap}
        depthWrite={false}
      />
    </mesh>
  );
}

/** Marks the scene ready after the first frame with physics mounted. */
function Ready() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => loadStore.set({ phase: 'ready' }));
  });
  return null;
}

/** Hands the DOM a switch to stop rendering while the band is off screen. */
function FrameControl() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    let active = true;
    renderControl.setActive = (a: boolean) => {
      if (a === active) return;
      active = a;
      setFrameloop(a ? 'always' : 'never');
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
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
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

    const k = Math.min(1, (1 - Math.exp(-dt * 3)) * 2.5);
    v.pos.x += v.mouse.x * 0.35 * (1 - e * 0.6);
    v.pos.y += -v.mouse.y * 0.2 * (1 - e * 0.6);
    camera.position.lerp(v.pos, k);
    v.smoothLook.lerp(v.look, k);
    camera.lookAt(v.smoothLook);
  });
  return null;
}
