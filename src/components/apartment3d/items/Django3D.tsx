"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { FLASH_INK, FlashOutline, FlashToonMaterial } from "../flashStyle";

/**
 * Collision-free perimeter walkway loop around Jake's 8.0x8.0 NYC apartment.
 * Every segment stays clear of the couch, coffee table, workbench, desk, bar cart, and globe table.
 */
const APARTMENT_WAYPOINTS: Array<{ x: number; z: number; restDuration?: number }> = [
  { x: 1.95, z: 1.15, restDuration: 5.0 }, // Right by Jake's feet on the rug!
  { x: 2.55, z: 2.45 },
  { x: 0.35, z: 2.85, restDuration: 4.5 }, // Front of coffee table
  { x: -1.55, z: 2.75 },
  { x: -1.95, z: 1.2 },
  { x: -1.95, z: -1.45, restDuration: 4.8 }, // Near xArm robot & couch corner
  { x: -0.65, z: -1.85 },
  { x: 1.05, z: -1.9, restDuration: 5.2 }, // In front of bar cart & writing desk
  { x: 2.55, z: -1.55 },
  { x: 2.55, z: 0.05 },
];

type Django3DProps = {
  /** When true, Django autonomously walks around the apartment and periodically lays down to chill. */
  roam?: boolean;
  isActive?: boolean;
  onHover?: (hovered: boolean) => void;
  onSelect?: () => void;
};

/**
 * Webkinz-Flash 3D Django:
 * Smoothly alternates between trotting around the apartment on 4 animated legs
 * and lying down comfortably in his current spot (paws stretched forward, wagging tail).
 */
export function Django3D({
  roam = false,
  isActive = false,
  onHover,
  onSelect,
}: Django3DProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const bodyRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Group | null>(null);
  const tailRef = useRef<THREE.Group | null>(null);
  const tongueRef = useRef<THREE.Mesh | null>(null);

  // 4 individually articulated leg pivots
  const legFLRef = useRef<THREE.Group | null>(null);
  const legFRRef = useRef<THREE.Group | null>(null);
  const legBLRef = useRef<THREE.Group | null>(null);
  const legBRRef = useRef<THREE.Group | null>(null);

  // Mutable patrol/rest state machine (kept in a ref so useFrame runs at 60fps with zero React re-renders)
  const simRef = useRef({
    wpIndex: 0,
    x: APARTMENT_WAYPOINTS[0].x,
    z: APARTMENT_WAYPOINTS[0].z,
    yaw: -0.6,
    phase: "rest" as "walk" | "rest",
    restTimer: 3.4, // Starts chilling briefly by Jake's feet, then gets up to roam!
    layBlend: 1, // 1 = lying down chilling, 0 = standing/walking
    walkCycle: 0,
    tailPhase: 0,
  });

  // Curved fluffy tail geometry
  const tailGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.16, 0.08, 0),
      new THREE.Vector3(-0.29, 0.24, 0),
      new THREE.Vector3(-0.24, 0.39, 0),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.068, 10, false);
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    const s = simRef.current;

    if (roam && rootRef.current) {
      if (s.phase === "rest") {
        s.layBlend = THREE.MathUtils.lerp(s.layBlend, 1, Math.min(1, dt * 4.5));
        s.restTimer -= dt;
        if (s.restTimer <= 0) {
          s.phase = "walk";
          s.wpIndex = (s.wpIndex + 1) % APARTMENT_WAYPOINTS.length;
        }
      } else {
        // Stand up smoothly before trotting at full speed
        s.layBlend = THREE.MathUtils.lerp(s.layBlend, 0, Math.min(1, dt * 5.5));
        const target = APARTMENT_WAYPOINTS[s.wpIndex];
        const dx = target.x - s.x;
        const dz = target.z - s.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.08) {
          if (target.restDuration) {
            s.phase = "rest";
            s.restTimer = target.restDuration;
          } else {
            s.wpIndex = (s.wpIndex + 1) % APARTMENT_WAYPOINTS.length;
          }
        } else {
          // Smoothly rotate toward movement direction (+X is Django's forward direction)
          const targetYaw = Math.atan2(-dz, dx);
          let diff = targetYaw - s.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          s.yaw += diff * Math.min(1, dt * 6.5);

          // Move forward once mostly stood up
          const moveFactor = Math.max(0, 1 - s.layBlend * 1.4);
          const speed = 1.05 * moveFactor;
          const step = Math.min(dist, speed * dt);
          s.x += (dx / dist) * step;
          s.z += (dz / dist) * step;
          s.walkCycle += dt * 9.5 * moveFactor;
        }
      }

      rootRef.current.position.set(s.x, 0.035, s.z);
      rootRef.current.rotation.y = s.yaw;

      const targetScale = isActive ? 1.07 : 1;
      const nextScale = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, Math.min(1, dt * 12));
      rootRef.current.scale.setScalar(nextScale);
    } else {
      s.layBlend = 1;
    }

    const lay = s.layBlend;
    const walkWeight = 1 - lay;
    const bounce = Math.abs(Math.sin(s.walkCycle)) * 0.045 * walkWeight;
    const breathe = Math.sin(t * 2.4) * 0.008 * lay;

    // Torso height shifts cleanly between lying on floor (y=0.20) and trotting upright (y=0.41)
    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(0.41, 0.21, lay) + bounce + breathe;
      bodyRef.current.rotation.z = Math.sin(s.walkCycle) * 0.04 * walkWeight;
    }

    // Leg articulation: diagonal trot when walking, stretched forward / tucked back when resting!
    const swingA = Math.sin(s.walkCycle) * 0.52 * walkWeight;
    const swingB = -swingA;

    // Front legs: standing = 0 rad (straight down), lying = +1.38 rad (stretched neatly forward along +X!)
    if (legFLRef.current) {
      legFLRef.current.rotation.z = THREE.MathUtils.lerp(swingA, 1.38, lay);
    }
    if (legFRRef.current) {
      legFRRef.current.rotation.z = THREE.MathUtils.lerp(swingB, 1.38, lay);
    }
    // Back legs: standing = 0 rad (straight down), lying = -1.25 rad (tucked cozily under haunches!)
    if (legBLRef.current) {
      legBLRef.current.rotation.z = THREE.MathUtils.lerp(swingB, -1.25, lay);
    }
    if (legBRRef.current) {
      legBRRef.current.rotation.z = THREE.MathUtils.lerp(swingA, -1.25, lay);
    }

    // Wagging fluffy tail (accumulate phase so speed transitions never cause high-frequency flutter)
    if (tailRef.current) {
      const wagSpeed = THREE.MathUtils.lerp(11.5, 6.2, lay);
      const wagAmp = THREE.MathUtils.lerp(0.42, 0.28, lay);
      const prevPhase = Number.isFinite(s.tailPhase) ? s.tailPhase : 0;
      s.tailPhase = (prevPhase + dt * wagSpeed) % (Math.PI * 2);
      tailRef.current.rotation.y = Math.sin(s.tailPhase) * wagAmp;
      tailRef.current.rotation.z = Math.sin(s.tailPhase) * 0.1;
    }

    // Happy subtle head bob
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 2.1) * 0.045 - bounce * 0.5;
    }

    if (tongueRef.current) {
      tongueRef.current.scale.y = 1 + Math.sin(t * 6.5) * 0.13;
    }
  });

  const coat = "#b95c2c";
  const coatDark = "#994820";
  const chestWhite = "#fff8ee";
  const muzzle = "#2a2630";
  const collar = "#283044";
  const tagBlue = "#38bdf8";

  const renderLeg = (color: string, isFront: boolean) => (
    <group>
      {/* Leg shaft descending from hip/shoulder pivot down -Y */}
      <mesh position={[0, -0.15, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.058, 0.28, 12]} />
        <FlashToonMaterial color={color} />
        <FlashOutline thickness={0.016} />
      </mesh>
      {/* Crisp White Paw at bottom */}
      <RoundedBox
        args={[0.14, 0.085, 0.12]}
        radius={0.03}
        smoothness={2}
        position={[isFront ? 0.025 : 0.015, -0.29, 0]}
        castShadow
      >
        <FlashToonMaterial color={chestWhite} />
        <FlashOutline thickness={0.015} />
      </RoundedBox>
    </group>
  );

  return (
    <group
      ref={rootRef}
      position={roam ? [APARTMENT_WAYPOINTS[0].x, 0.035, APARTMENT_WAYPOINTS[0].z] : [0, 0, 0]}
      rotation={roam ? [0, -0.6, 0] : [0, 0, 0]}
      onPointerOver={
        onHover
          ? (e) => {
              e.stopPropagation();
              if (e.pointerType !== "mouse") return;
              document.body.style.cursor = "pointer";
              onHover(true);
            }
          : undefined
      }
      onPointerOut={
        onHover
          ? (e) => {
              e.stopPropagation();
              if (e.pointerType !== "mouse") return;
              document.body.style.cursor = "auto";
              onHover(false);
            }
          : undefined
      }
      onClick={
        onSelect
          ? (e) => {
              e.stopPropagation();
              if (e.delta > 6) return;
              onSelect();
            }
          : undefined
      }
    >
      {/* Grounded Flat Shadow That Follows Django Everywhere */}
      <mesh position={[0.02, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.66, 22]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* === ANIMATED BODY ASSEMBLY (Raises to Walk, Lowers to Chill!) === */}
      <group ref={bodyRef} position={[0, 0.21, 0]}>
        {/* Main Chestnut Torso */}
        <RoundedBox args={[0.8, 0.36, 0.48]} radius={0.13} smoothness={3} position={[-0.06, 0.02, 0]} castShadow receiveShadow>
          <FlashToonMaterial color={coat} />
          <FlashOutline thickness={0.022} />
        </RoundedBox>

        {/* Iconic White Chest Fur Patch */}
        <RoundedBox args={[0.23, 0.3, 0.33]} radius={0.085} smoothness={2} position={[0.27, 0.03, 0]} castShadow>
          <FlashToonMaterial color={chestWhite} />
          <FlashOutline thickness={0.018} />
        </RoundedBox>

        {/* 4 Articulated Legs Mounted at Shoulders & Hips */}
        <group ref={legFLRef} position={[0.22, -0.06, -0.17]}>
          {renderLeg(coat, true)}
        </group>
        <group ref={legFRRef} position={[0.22, -0.06, 0.17]}>
          {renderLeg(coat, true)}
        </group>
        <group ref={legBLRef} position={[-0.3, -0.06, -0.17]}>
          {renderLeg(coatDark, false)}
        </group>
        <group ref={legBRRef} position={[-0.3, -0.06, 0.17]}>
          {renderLeg(coatDark, false)}
        </group>

        {/* Wagging Fluffy Tail */}
        <group ref={tailRef} position={[-0.44, 0.04, 0]}>
          <mesh geometry={tailGeometry} castShadow>
            <FlashToonMaterial color={coatDark} />
            <FlashOutline thickness={0.018} />
          </mesh>
        </group>

        {/* Dark Collar + Shiny Sky-Blue Bone Tag! */}
        <mesh position={[0.27, 0.21, 0]} rotation={[0, 0, -0.35]} castShadow>
          <torusGeometry args={[0.185, 0.04, 10, 22]} />
          <FlashToonMaterial color={collar} />
          <FlashOutline thickness={0.016} />
        </mesh>
        <group position={[0.44, 0.12, 0]} rotation={[0, Math.PI / 2, 0.15]}>
          <RoundedBox args={[0.135, 0.052, 0.03]} radius={0.013} smoothness={2} castShadow>
            <FlashToonMaterial color={tagBlue} />
            <FlashOutline thickness={0.012} />
          </RoundedBox>
          {[
            [-0.068, 0.024],
            [-0.068, -0.024],
            [0.068, 0.024],
            [0.068, -0.024],
          ].map(([bx, by], i) => (
            <mesh key={i} position={[bx, by, 0]} castShadow>
              <sphereGeometry args={[0.026, 10, 10]} />
              <FlashToonMaterial color={tagBlue} />
              <FlashOutline thickness={0.01} />
            </mesh>
          ))}
        </group>

        {/* === EXPRESSIVE HEAD === */}
        <group ref={headRef} position={[0.31, 0.42, 0]}>
          <RoundedBox args={[0.41, 0.39, 0.41]} radius={0.135} smoothness={3} castShadow>
            <FlashToonMaterial color={coat} />
            <FlashOutline thickness={0.022} />
          </RoundedBox>

          {/* Semi-Folded Shepherd Ears */}
          {[-1, 1].map((side) => (
            <group key={side} position={[-0.04, 0.21, side * 0.165]} rotation={[side * 0.25, 0, -0.15]}>
              <RoundedBox args={[0.125, 0.175, 0.088]} radius={0.028} smoothness={2} position={[0, 0.06, 0]} castShadow>
                <FlashToonMaterial color={coatDark} />
                <FlashOutline thickness={0.016} />
              </RoundedBox>
              <RoundedBox
                args={[0.125, 0.135, 0.078]}
                radius={0.026}
                smoothness={2}
                position={[0.06, 0.11, side * 0.03]}
                rotation={[side * 0.4, 0, -0.75]}
                castShadow
              >
                <FlashToonMaterial color={coatDark} />
                <FlashOutline thickness={0.016} />
              </RoundedBox>
            </group>
          ))}

          {/* Signature Dark Charcoal-Black Snout / Muzzle */}
          <RoundedBox args={[0.25, 0.175, 0.225]} radius={0.058} smoothness={2} position={[0.235, -0.05, 0]} castShadow>
            <FlashToonMaterial color={muzzle} />
            <FlashOutline thickness={0.018} />
          </RoundedBox>

          {/* Glossy Black Nose Tip */}
          <RoundedBox args={[0.078, 0.072, 0.105]} radius={0.028} smoothness={2} position={[0.35, 0.01, 0]} castShadow>
            <FlashToonMaterial color="#14111a" />
            <FlashOutline thickness={0.014} />
          </RoundedBox>

          {/* Happy Pink Tongue */}
          <mesh ref={tongueRef} position={[0.3, -0.135, 0]} rotation={[0, 0, 0.35]} castShadow>
            <capsuleGeometry args={[0.036, 0.058, 8, 12]} />
            <FlashToonMaterial color="#ff7aa2" />
            <FlashOutline thickness={0.012} />
          </mesh>

          {/* Bright Webkinz Flash Cartoon Eyes + Catchlights */}
          {[-0.108, 0.108].map((z) => (
            <group key={z} position={[0.195, 0.058, z]}>
              <mesh>
                <sphereGeometry args={[0.046, 14, 14]} />
                <meshBasicMaterial color={FLASH_INK} />
              </mesh>
              <mesh position={[0.035, 0.017, z > 0 ? 0.011 : -0.011]}>
                <sphereGeometry args={[0.016, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
