"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  CuboidCollider,
  CylinderCollider,
  InstancedRigidBodies,
  RigidBody,
  type InstancedRigidBodyProps,
  type RapierRigidBody,
} from "@react-three/rapier";
import type { TyreParts } from "@/lib/tyreGeometry";
import { createPileMaterials } from "@/lib/materials";
import { PHYSICS } from "@/lib/config";
import { scroll } from "@/lib/store";

/** Pose of the tyre lifted out of the pile, shared with <HeroTyre>. */
export const heroLink = {
  captured: false,
  index: -1,
  position: new THREE.Vector3(0, 0.5, 0.5),
  quaternion: new THREE.Quaternion(),
};

/** Deterministic random so every visit gets the same nicely-mixed pile. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Props = {
  parts: TyreParts;
  count: number;
  shadows: boolean;
  portrait: boolean;
  /** Freeze/unfreeze the simulation (the pile stops once the hero tyre is lifted). */
  onCapture: (captured: boolean) => void;
};

const CAPTURE_AT = 0.002;
const WORN_SHARE = 0.6; // fraction of the pile that are worn casings waiting for retreading

export function TyrePile({ parts, count, shadows, portrait, onCapture }: Props) {
  const bodies = useRef<(RapierRigidBody | null)[] | null>(null);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const halfWidth = portrait ? PHYSICS.pileHalfWidthPortrait : PHYSICS.pileHalfWidth;

  const { instances, wornFlags } = useMemo(() => {
    const rand = mulberry32(42);
    const r = (a: number, b: number) => a + (b - a) * rand();
    const j = PHYSICS.spawnLinearJitter;
    const w = PHYSICS.spawnAngularJitter;
    const list: InstancedRigidBodyProps[] = [];
    const worn: number[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        key: `tyre-${i}`,
        position: [
          r(-halfWidth * 0.85, halfWidth * 0.85),
          PHYSICS.spawnBaseY + i * PHYSICS.spawnStepY + r(0, 0.5),
          r(PHYSICS.pileDepthBack * 0.6, PHYSICS.pileDepthFront * 0.6),
        ],
        rotation: [r(0, Math.PI), r(0, Math.PI), r(0, Math.PI)],
        linearVelocity: [r(-j, j), r(-2, 0), r(-j * 0.5, j * 0.5)],
        angularVelocity: [r(-w, w), r(-w, w), r(-w, w)],
      });
      worn.push(rand() < WORN_SHARE ? 1 : 0);
    }
    if (!worn.includes(1)) worn[0] = 1; // the hero must be a worn casing
    return { instances: list, wornFlags: worn };
  }, [count, halfWidth]);

  const geometry = useMemo(() => {
    const g = parts.pile.clone();
    g.setAttribute("aHide", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    g.setAttribute("aWorn", new THREE.InstancedBufferAttribute(Float32Array.from(wornFlags), 1));
    return g;
  }, [parts, count, wornFlags]);

  const materials = useMemo(() => createPileMaterials(), []);

  useEffect(() => {
    if (mesh.current) mesh.current.customDepthMaterial = materials.depth;
    return () => {
      geometry.dispose();
    };
  }, [geometry, materials]);

  useEffect(() => () => {
    materials.list.forEach((m) => m.dispose());
    materials.depth.dispose();
  }, [materials]);

  useFrame(() => {
    const h = scroll.hero;
    const list = bodies.current;
    const hide = geometry.getAttribute("aHide") as THREE.InstancedBufferAttribute;

    if (h > CAPTURE_AT && !heroLink.captured && list) {
      // Pick the worn tyre that sits highest, nearest the centre and the front.
      let best = -1;
      let bestScore = -Infinity;
      list.forEach((b, i) => {
        if (!b || !wornFlags[i]) return;
        const t = b.translation();
        const score = t.y * 1.2 - Math.abs(t.x) * 0.45 + t.z * 0.35;
        if (score > bestScore) {
          bestScore = score;
          best = i;
        }
      });
      if (best >= 0) {
        const b = list[best]!;
        const t = b.translation();
        const q = b.rotation();
        heroLink.position.set(t.x, t.y, t.z);
        heroLink.quaternion.set(q.x, q.y, q.z, q.w);
        heroLink.index = best;
        heroLink.captured = true;
        hide.setX(best, 1);
        hide.needsUpdate = true;
        onCapture(true);
      }
    } else if (h <= CAPTURE_AT && heroLink.captured) {
      hide.setX(heroLink.index, 0);
      hide.needsUpdate = true;
      heroLink.captured = false;
      onCapture(false);
    }

    // Fade the rest of the pile out as the hero tyre rises.
    const opacity = 1 - THREE.MathUtils.smoothstep(h, 0.05, 0.7);
    materials.list.forEach((m) => {
      m.opacity = opacity;
      m.transparent = opacity < 0.999;
      m.depthWrite = opacity > 0.5;
    });
    if (mesh.current) mesh.current.visible = opacity > 0.01;
  });

  const hh = parts.halfWidth;
  return (
    <>
      <InstancedRigidBodies
        ref={bodies}
        instances={instances}
        colliders={false}
        restitution={PHYSICS.restitution}
        friction={PHYSICS.friction}
        linearDamping={PHYSICS.linearDamping}
        angularDamping={PHYSICS.angularDamping}
        colliderNodes={[<CylinderCollider key="c" args={[hh, parts.radius]} />]}
      >
        <instancedMesh
          ref={mesh}
          args={[geometry, materials.list, count]}
          castShadow={shadows}
          receiveShadow={shadows}
          frustumCulled={false}
        />
      </InstancedRigidBodies>

      {/* Floor + invisible walls keep the pile in frame. */}
      <RigidBody type="fixed" colliders={false} friction={1} restitution={0.2}>
        <CuboidCollider args={[30, 0.5, 30]} position={[0, -0.5, 0]} />
        <CuboidCollider args={[0.5, 10, 10]} position={[-halfWidth - 0.5, 10, 0]} />
        <CuboidCollider args={[0.5, 10, 10]} position={[halfWidth + 0.5, 10, 0]} />
        <CuboidCollider args={[halfWidth + 1, 10, 0.5]} position={[0, 10, PHYSICS.pileDepthBack - 0.5]} />
        <CuboidCollider args={[halfWidth + 1, 10, 0.5]} position={[0, 10, PHYSICS.pileDepthFront + 0.5]} />
      </RigidBody>
    </>
  );
}
