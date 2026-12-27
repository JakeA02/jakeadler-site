"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { FLASH_INK, FlashCreases, FlashOutline, FlashToonMaterial } from "../flashStyle";

function useYcBadgeTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ff6600";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = FLASH_INK;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 118, 118);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 82px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Y", 64, 69);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/**
 * Webkinz-Flash 3D UFACTORY xArm 6 Collaborative Robot Arm + 2-Finger Electric Gripper
 * mounted on a clean robotics lab workbench (Intelligence Factory YC '26).
 */
export function RobotArm3D() {
  const turretRef = useRef<THREE.Group | null>(null);
  const shoulderRef = useRef<THREE.Group | null>(null);
  const elbowRef = useRef<THREE.Group | null>(null);
  const wristRef = useRef<THREE.Group | null>(null);
  const leftFingerRef = useRef<THREE.Group | null>(null);
  const rightFingerRef = useRef<THREE.Group | null>(null);
  const ycTex = useYcBadgeTexture();

  // Curved flex conduit cable hugging the upper arm
  const cableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.08, 0),
      new THREE.Vector3(-0.18, 0.36, 0.04),
      new THREE.Vector3(-0.16, 0.66, 0.02),
      new THREE.Vector3(-0.07, 0.86, 0),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.02, 8, false);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (turretRef.current) {
      turretRef.current.rotation.y = Math.sin(t * 0.7) * 0.42;
    }
    if (shoulderRef.current) {
      shoulderRef.current.rotation.z = 0.24 + Math.sin(t * 1.1) * 0.14;
    }
    if (elbowRef.current) {
      elbowRef.current.rotation.z = -1.25 + Math.sin(t * 1.1 + 0.6) * 0.22;
    }
    if (wristRef.current) {
      wristRef.current.rotation.z = -0.58 + Math.sin(t * 1.1 + 1.2) * 0.16;
    }
    // Iconic 2-finger parallel-jaw electric xArm Gripper smoothly pinching & opening!
    const gripOpen = 0.048 + (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.065;
    if (leftFingerRef.current) leftFingerRef.current.position.z = -gripOpen;
    if (rightFingerRef.current) rightFingerRef.current.position.z = gripOpen;
  });

  const xWhite = "#f8fafc";
  const xCharcoal = "#2c3445";
  const xTeal = "#0ea5a4";
  const steelDark = "#334155";
  const steelTop = "#e2e8f0";

  return (
    <group>
      {/* Flat Graphic Shadow */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.05, 1.55]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* === CLEAN ROBOTICS LAB WORKBENCH === */}
      {/* Four Steel Legs */}
      {[
        [-0.82, 0.48, -0.56],
        [0.82, 0.48, -0.56],
        [-0.82, 0.48, 0.56],
        [0.82, 0.48, 0.56],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.1, 0.96, 0.1]} />
          <FlashToonMaterial color={steelDark} />
          <FlashCreases threshold={20} />
        </mesh>
      ))}

      {/* Lower Steel Cross-Shelf */}
      <mesh position={[0, 0.26, 0]} receiveShadow>
        <boxGeometry args={[1.64, 0.07, 1.12]} />
        <FlashToonMaterial color="#64748b" />
        <FlashCreases threshold={20} />
      </mesh>

      {/* Clean Lab Tabletop */}
      <RoundedBox args={[1.9, 0.13, 1.4]} radius={0.02} smoothness={2} position={[0, 0.99, 0]} castShadow receiveShadow>
        <FlashToonMaterial color={steelTop} />
        <FlashOutline thickness={0.022} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {/* Dark Matte Optical Breadboard Mounting Plate */}
      <mesh position={[-0.08, 1.075, 0]} receiveShadow>
        <boxGeometry args={[1.28, 0.04, 1.05]} />
        <FlashToonMaterial color="#1e293b" />
        <FlashCreases threshold={20} />
      </mesh>

      {/* Compact E-Stop Control Box on Front-Right Corner */}
      <group position={[0.7, 1.12, 0.42]}>
        <RoundedBox args={[0.24, 0.12, 0.24]} radius={0.015} smoothness={2} castShadow>
          <FlashToonMaterial color="#f8fafc" />
          <FlashOutline thickness={0.014} />
        </RoundedBox>
        <mesh position={[0, 0.085, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.055, 0.055, 16]} />
          <FlashToonMaterial color="#ef4444" />
          <FlashOutline thickness={0.014} />
        </mesh>
      </group>

      {/* Crisp Orange YC Badge on Front Apron of Bench */}
      <mesh position={[0.62, 0.99, 0.715]}>
        <planeGeometry args={[0.18, 0.18]} />
        <meshBasicMaterial map={ycTex} />
      </mesh>

      {/* === UFACTORY xArm 6 COLLABORATIVE ROBOT ARM === */}
      <group position={[-0.14, 1.095, 0]}>
        {/* Bolted Circular Steel Base Flange */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.27, 0.08, 22]} />
          <FlashToonMaterial color={xCharcoal} />
          <FlashOutline thickness={0.018} />
        </mesh>

        {/* Joint 1: Rotating Pedestal Turret */}
        <group ref={turretRef} position={[0, 0.08, 0]}>
          {/* White Cylindrical Pedestal */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.155, 0.165, 0.28, 22]} />
            <FlashToonMaterial color={xWhite} />
            <FlashOutline thickness={0.018} />
          </mesh>
          {/* Glowing Teal Status Collar Ring */}
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.166, 0.166, 0.045, 22]} />
            <FlashToonMaterial color={xTeal} />
          </mesh>

          {/* Dark Charcoal Rotary Joint 2 Housing */}
          <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.28, 22]} />
            <FlashToonMaterial color={xCharcoal} />
            <FlashOutline thickness={0.018} />
          </mesh>

          {/* === JOINT 2: SHOULDER + UPPER ARM LINK === */}
          <group ref={shoulderRef} position={[0, 0.34, 0]}>
            {/* Shoulder Servo Endcap */}
            <mesh position={[0, 0, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.04, 18]} />
              <FlashToonMaterial color={xTeal} />
              <FlashOutline thickness={0.014} />
            </mesh>

            {/* Matte-White Cylindrical Upper Arm Tube */}
            <mesh position={[0, 0.46, 0]} castShadow>
              <cylinderGeometry args={[0.115, 0.125, 0.88, 20]} />
              <FlashToonMaterial color={xWhite} />
              <FlashOutline thickness={0.018} />
            </mesh>

            {/* Flex Conduit Cable Along Arm */}
            <mesh geometry={cableGeo} castShadow>
              <FlashToonMaterial color="#181c26" />
              <FlashOutline thickness={0.01} />
            </mesh>

            {/* === JOINT 3: ELBOW SERVO DRUM + FOREARM === */}
            <group ref={elbowRef} position={[0, 0.9, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.125, 0.125, 0.25, 22]} />
                <FlashToonMaterial color={xCharcoal} />
                <FlashOutline thickness={0.018} />
              </mesh>
              <mesh position={[0, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.035, 18]} />
                <FlashToonMaterial color="#f97316" />
                <FlashOutline thickness={0.013} />
              </mesh>

              {/* Tapered Matte-White Forearm Tube */}
              <mesh position={[0, 0.38, 0]} castShadow>
                <cylinderGeometry args={[0.088, 0.105, 0.72, 20]} />
                <FlashToonMaterial color={xWhite} />
                <FlashOutline thickness={0.018} />
              </mesh>

              {/* === JOINT 4/5: WRIST ACTUATOR + 2-FINGER ELECTRIC xArm GRIPPER === */}
              <group ref={wristRef} position={[0, 0.74, 0]}>
                {/* Wrist Rotary Drum */}
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.092, 0.092, 0.2, 20]} />
                  <FlashToonMaterial color={xCharcoal} />
                  <FlashOutline thickness={0.016} />
                </mesh>

                {/* White Wrist Extension Collar */}
                <mesh position={[0, 0.11, 0]} castShadow>
                  <cylinderGeometry args={[0.075, 0.075, 0.12, 18]} />
                  <FlashToonMaterial color={xWhite} />
                  <FlashOutline thickness={0.015} />
                </mesh>

                {/* Iconic Black xArm Parallel-Jaw Gripper Actuator Block */}
                <RoundedBox args={[0.15, 0.14, 0.28]} radius={0.018} smoothness={2} position={[0, 0.23, 0]} castShadow>
                  <FlashToonMaterial color={xCharcoal} />
                  <FlashOutline thickness={0.016} />
                </RoundedBox>
                {/* Status Indicator Stripe on Gripper */}
                <mesh position={[0.078, 0.23, 0]}>
                  <boxGeometry args={[0.01, 0.035, 0.14]} />
                  <meshBasicMaterial color="#4ade80" />
                </mesh>

                {/* Left Parallel Mechanical Finger (slides along -Z) */}
                <group ref={leftFingerRef} position={[0, 0.3, -0.075]}>
                  <RoundedBox args={[0.055, 0.16, 0.04]} radius={0.008} smoothness={2} position={[0, 0.08, -0.02]} rotation={[0.15, 0, 0]} castShadow>
                    <FlashToonMaterial color="#cbd5e1" />
                    <FlashOutline thickness={0.013} />
                  </RoundedBox>
                  {/* Parallel Finger Tip + Black Rubber Grip Pad */}
                  <RoundedBox args={[0.055, 0.11, 0.042]} radius={0.008} smoothness={2} position={[0, 0.19, 0.005]} castShadow>
                    <FlashToonMaterial color="#181c26" />
                    <FlashOutline thickness={0.013} />
                  </RoundedBox>
                </group>

                {/* Right Parallel Mechanical Finger (slides along +Z) */}
                <group ref={rightFingerRef} position={[0, 0.3, 0.075]}>
                  <RoundedBox args={[0.055, 0.16, 0.04]} radius={0.008} smoothness={2} position={[0, 0.08, 0.02]} rotation={[-0.15, 0, 0]} castShadow>
                    <FlashToonMaterial color="#cbd5e1" />
                    <FlashOutline thickness={0.013} />
                  </RoundedBox>
                  <RoundedBox args={[0.055, 0.11, 0.042]} radius={0.008} smoothness={2} position={[0, 0.19, -0.005]} castShadow>
                    <FlashToonMaterial color="#181c26" />
                    <FlashOutline thickness={0.013} />
                  </RoundedBox>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
