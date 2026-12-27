"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  FLASH_INK,
  FlashCreases,
  FlashOutline,
  FlashToonMaterial,
  ToonLimb,
} from "../flashStyle";

function useSculptedHeadGeometry() {
  return useMemo(() => {
    // Stylized cartoon head profile (latheY: -0.255 chin -> +0.252 crown)
    // Gives a tapered jawline, defined cheekbones, and natural oval proportions instead of a round ball
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -0.255),
      new THREE.Vector2(0.062, -0.246),
      new THREE.Vector2(0.112, -0.222),
      new THREE.Vector2(0.148, -0.178),
      new THREE.Vector2(0.175, -0.115),
      new THREE.Vector2(0.193, -0.035),
      new THREE.Vector2(0.2, 0.055),
      new THREE.Vector2(0.192, 0.135),
      new THREE.Vector2(0.156, 0.2),
      new THREE.Vector2(0.092, 0.238),
      new THREE.Vector2(0.0, 0.252),
    ];
    // Start at -PI/2 so the UV seam sits at the back of the head (-Y) and u=0.5 is dead-center front face (+Y)
    const geo = new THREE.LatheGeometry(profile, 32, -Math.PI / 2, Math.PI * 2);
    // Rotate so +latheY (crown) aligns with -X, -latheY (chin) aligns with +X, and front face faces +Y
    geo.rotateZ(Math.PI / 2);

    // Subtle non-uniform sculpting: slightly narrower temples/sides (Z) and slightly flatter face plane (Y)
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // Gentle jaw taper on the lower front face (x > 0.08) for crisp chin definition
      const jawFactor = x > 0.08 ? 1 - Math.min(1, (x - 0.08) / 0.18) * 0.08 : 1;
      // Subtle forward chin projection on the front (+Y) half
      const chinLift = y > 0 && x > 0.12 ? Math.min(1, (x - 0.12) / 0.13) * 0.012 : 0;

      pos.setXYZ(i, x, y * 0.93 + chinLift, z * 0.95 * jawFactor);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/**
 * Flat, built-in 2D Flash face texture mapped cleanly onto the sculpted head:
 * Calm, relaxed blue cartoon eyes (zero protruding 3D eyeball domes) + subtle cheek warmth.
 */
function useDayFaceTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Base warm skin fill
    ctx.fillStyle = "#fde0c8";
    ctx.fillRect(0, 0, 512, 512);

    // Soft warm cheek blush built right into the face
    ctx.fillStyle = "rgba(240, 144, 134, 0.22)";
    ctx.beginPath();
    ctx.ellipse(205, 272, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(307, 272, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Relaxed, friendly flat blue cartoon eyes (centered at u=0.5 ± 0.06, v=0.568 -> y=221)
    const drawFlatBlueEye = (cx: number, cy: number) => {
      const rx = 11.5;
      const ry = 13.5;

      // Clip to calm oval eye shape with a slightly relaxed upper eyelid
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();

      // Rich calm denim-blue iris fill (no staring white sclera ring!)
      ctx.fillStyle = "#3672b8";
      ctx.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4);

      // Subtle deeper blue shade under the upper lid for natural Flash cartoon depth
      ctx.fillStyle = "#24528c";
      ctx.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 0.85);

      // Soft dark pupil centered nicely
      ctx.fillStyle = FLASH_INK;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1.5, 5.2, 6.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny crisp white specular catchlight
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - 3.6, cy - 3.2, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Subtle relaxed skin eyelid dipping gently across top 22% (chill vibe, not startled!)
      ctx.fillStyle = "#f7d4b8";
      ctx.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 0.44);

      ctx.restore();

      // Clean dark-ink Flash outline around the eye & relaxed upper lash line
      ctx.strokeStyle = FLASH_INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();

      // Crisp slightly heavier upper lid line
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - rx - 1, cy - ry * 0.52);
      ctx.quadraticCurveTo(cx, cy - ry * 0.68, cx + rx + 1, cy - ry * 0.52);
      ctx.stroke();
    };

    drawFlatBlueEye(225, 221);
    drawFlatBlueEye(287, 221);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function useHairCapGeometry() {
  return useMemo(() => {
    // Hugs the upper cranium and back of the sculpted head cleanly (leaves forehead & eyebrows completely open)
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.194, 0.02),
      new THREE.Vector2(0.208, 0.075),
      new THREE.Vector2(0.203, 0.142),
      new THREE.Vector2(0.168, 0.206),
      new THREE.Vector2(0.102, 0.246),
      new THREE.Vector2(0.0, 0.264),
    ];
    const geo = new THREE.LatheGeometry(profile, 30);
    geo.rotateZ(Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const origX = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // Smoothly tilt the hairline: high above forehead (-0.16) in front (+Y), down to nape (+0.07) in back (-Y)
      const t = Math.max(0, Math.min(1, (-origX - 0.02) / 0.244));
      const yNorm = y / 0.2;
      const shift = (1 - t) * (-0.025 - yNorm * 0.115);

      pos.setXYZ(i, origX + shift, y * 0.96, z * 0.985);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function makeFlashNoteTexture(symbol: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.font = "900 84px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 15;
  ctx.strokeStyle = FLASH_INK;
  ctx.strokeText(symbol, 64, 68);
  ctx.fillStyle = color;
  ctx.fillText(symbol, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function FlashMusicNotes({ position }: { position: [number, number, number] }) {
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const notes = useMemo(
    () => [
      { tex: makeFlashNoteTexture("♪", "#6366f1"), offset: 0, dx: -0.22, dz: 0.14 },
      { tex: makeFlashNoteTexture("♫", "#ec4899"), offset: 0.33, dx: 0.18, dz: -0.1 },
      { tex: makeFlashNoteTexture("♪", "#0ea5a4"), offset: 0.66, dx: -0.05, dz: 0.22 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    notes.forEach((n, idx) => {
      const sp = spriteRefs.current[idx];
      if (!sp) return;
      const cycle = ((t * 0.42 + n.offset) % 1 + 1) % 1;
      sp.position.x = n.dx * cycle + Math.sin(cycle * Math.PI * 2) * 0.07;
      sp.position.y = cycle * 1.05;
      sp.position.z = n.dz * cycle;
      const s = Math.sin(cycle * Math.PI);
      sp.scale.setScalar(0.18 + s * 0.2);
      sp.material.opacity = Math.min(1, s * 1.6);
    });
  });

  return (
    <group position={position}>
      {notes.map((n, idx) => (
        <sprite
          key={idx}
          ref={(el) => {
            spriteRefs.current[idx] = el;
          }}
        >
          <spriteMaterial map={n.tex} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

function FlashSleepZzz({ position }: { position: [number, number, number] }) {
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const zzzs = useMemo(
    () => [
      { tex: makeFlashNoteTexture("z", "#c7d2fe"), offset: 0, dx: -0.14, dz: 0.1 },
      { tex: makeFlashNoteTexture("Z", "#a5b4fc"), offset: 0.35, dx: 0.12, dz: -0.08 },
      { tex: makeFlashNoteTexture("z", "#93c5fd"), offset: 0.7, dx: -0.04, dz: 0.14 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    zzzs.forEach((z, idx) => {
      const sp = spriteRefs.current[idx];
      if (!sp) return;
      const cycle = ((t * 0.24 + z.offset) % 1 + 1) % 1;
      sp.position.x = z.dx * cycle + Math.sin(cycle * Math.PI * 2) * 0.05;
      sp.position.y = cycle * 0.92;
      sp.position.z = z.dz * cycle;
      const s = Math.sin(cycle * Math.PI);
      sp.scale.setScalar(0.13 + s * 0.17);
      sp.material.opacity = Math.min(0.85, s * 1.35);
    });
  });

  return (
    <group position={position}>
      {zzzs.map((z, idx) => (
        <sprite
          key={idx}
          ref={(el) => {
            spriteRefs.current[idx] = el;
          }}
        >
          <spriteMaterial map={z.tex} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export function CouchAndJake3D({
  showRug = true,
  isNight = false,
}: {
  showRug?: boolean;
  isNight?: boolean;
}) {
  const headGroupRef = useRef<THREE.Group | null>(null);
  const sculptedHeadGeo = useSculptedHeadGeometry();
  const hairCapGeo = useHairCapGeometry();
  const dayFaceTexture = useDayFaceTexture();

  const smirkGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.132, 0.153, -0.05),
      new THREE.Vector3(0.138, 0.165, -0.015),
      new THREE.Vector3(0.133, 0.166, 0.022),
      new THREE.Vector3(0.114, 0.157, 0.055),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.0085, 8, false);
  }, []);

  const closedEyeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.006, 0.004, -0.024),
      new THREE.Vector3(0.014, 0.009, 0),
      new THREE.Vector3(0.006, 0.004, 0.024),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.0065, 8, false);
  }, []);

  const headbandGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.005, -0.22),
      new THREE.Vector3(-0.155, 0.01, -0.205),
      new THREE.Vector3(-0.275, 0.02, -0.115),
      new THREE.Vector3(-0.305, 0.025, 0),
      new THREE.Vector3(-0.275, 0.02, 0.115),
      new THREE.Vector3(-0.155, 0.01, 0.205),
      new THREE.Vector3(0.0, 0.005, 0.22),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.03, 12, false);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (headGroupRef.current) {
      // Upbeat head nod during the day; calm slow sleeping rest at night
      headGroupRef.current.rotation.z = isNight
        ? -0.39 + Math.sin(t * 1.1) * 0.012
        : -0.36 + Math.sin(t * 4.2) * 0.06;
    }
  });

  const sofaBase = "#203563";
  const sofaCushion = "#2e4b8a";
  const sofaBack = "#395ca3";
  const woodLeg = "#8c532b";

  const skin = "#fde0c8";
  const hair = "#4a3222";
  const shirt = "#4d7c66";
  const pants = "#303a4f";
  const socks = "#f8fafc";
  const hpPrimary = "#5b52f5";
  const hpPad = "#261f47";

  return (
    <group>
      {/* Optional Layered Woven Area Rug (frames both the couch and the coffee table in front!) */}
      {showRug ? (
        <group>
          <mesh position={[0.1, 0.015, 0.85]} receiveShadow>
            <boxGeometry args={[4.4, 0.03, 3.45]} />
            <FlashToonMaterial color="#259aa8" />
            <FlashCreases threshold={15} />
          </mesh>
          <mesh position={[0.1, 0.022, 0.85]} receiveShadow>
            <boxGeometry args={[3.95, 0.03, 3.0]} />
            <FlashToonMaterial color="#fff5e1" />
            <FlashCreases threshold={15} />
          </mesh>
          <mesh position={[0.1, 0.029, 0.85]} receiveShadow>
            <boxGeometry args={[3.35, 0.03, 2.4]} />
            <FlashToonMaterial color="#eb6b47" />
            <FlashCreases threshold={15} />
          </mesh>
        </group>
      ) : null}

      {/* Flat Graphic Shadow Under Couch */}
      <mesh position={[0, 0.048, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.14, 1.36]} />
        <meshBasicMaterial color="#1f1830" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      {/* Tapered Oak Legs */}
      {[
        [-1.32, 0.12, -0.45],
        [1.32, 0.12, -0.45],
        [-1.32, 0.12, 0.52],
        [1.32, 0.12, 0.52],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.06, 0.042, 0.24, 12]} />
          <FlashToonMaterial color={woodLeg} />
          <FlashOutline thickness={0.02} />
        </mesh>
      ))}

      {/* Tailored Navy Sofa Frame */}
      <RoundedBox args={[3.0, 0.26, 1.24]} radius={0.025} smoothness={2} position={[0, 0.34, 0.04]} castShadow receiveShadow>
        <FlashToonMaterial color={sofaBase} />
        <FlashOutline thickness={0.024} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      <RoundedBox args={[3.0, 1.02, 0.26]} radius={0.028} smoothness={2} position={[0, 0.91, -0.47]} castShadow receiveShadow>
        <FlashToonMaterial color={sofaBase} />
        <FlashOutline thickness={0.024} />
        <FlashCreases threshold={25} />
      </RoundedBox>

      {[-0.84, 0, 0.84].map((x) => (
        <RoundedBox
          key={x}
          args={[0.82, 0.2, 0.96]}
          radius={0.032}
          smoothness={2}
          position={[x, 0.55, 0.14]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={sofaCushion} />
          <FlashOutline thickness={0.02} />
          <FlashCreases threshold={28} />
        </RoundedBox>
      ))}

      {[-0.84, 0, 0.84].map((x) => (
        <RoundedBox
          key={x}
          args={[0.8, 0.64, 0.22]}
          radius={0.032}
          smoothness={2}
          position={[x, 0.97, -0.26]}
          rotation={[-0.08, 0, 0]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={sofaBack} />
          <FlashOutline thickness={0.02} />
          <FlashCreases threshold={28} />
        </RoundedBox>
      ))}

      {[-1.38, 1.38].map((x) => (
        <RoundedBox
          key={x}
          args={[0.26, 0.58, 1.24]}
          radius={0.028}
          smoothness={2}
          position={[x, 0.72, 0.04]}
          castShadow
          receiveShadow
        >
          <FlashToonMaterial color={sofaCushion} />
          <FlashOutline thickness={0.024} />
          <FlashCreases threshold={25} />
        </RoundedBox>
      ))}

      {/* Mustard Throw Pillow */}
      <RoundedBox
        args={[0.46, 0.16, 0.52]}
        radius={0.045}
        smoothness={2}
        position={[-0.96, 0.74, 0.14]}
        rotation={[0, 0, -0.34]}
        castShadow
        receiveShadow
      >
        <FlashToonMaterial color="#fbbf24" />
        <FlashOutline thickness={0.022} />
      </RoundedBox>

      {/* === JAKE LAYING FLAT ON HIS BACK === */}
      <group position={[0.04, 0.65, 0.14]}>
        <ToonLimb from={[0.14, 0.07, -0.12]} to={[0.94, 0.06, -0.12]} rStart={0.105} rEnd={0.078} color={pants} outline={0.02} />
        <ToonLimb from={[0.14, 0.07, 0.12]} to={[0.94, 0.06, 0.12]} rStart={0.105} rEnd={0.078} color={pants} outline={0.02} />

        {[-0.12, 0.12].map((z) => (
          <RoundedBox
            key={z}
            args={[0.12, 0.24, 0.13]}
            radius={0.03}
            smoothness={2}
            position={[1.0, 0.12, z]}
            rotation={[0, 0, -0.16]}
            castShadow
          >
            <FlashToonMaterial color={socks} />
            <FlashOutline thickness={0.018} />
          </RoundedBox>
        ))}

        <RoundedBox args={[0.26, 0.18, 0.42]} radius={0.035} smoothness={2} position={[0.12, 0.09, 0]} castShadow>
          <FlashToonMaterial color={pants} />
          <FlashOutline thickness={0.02} />
        </RoundedBox>

        <RoundedBox args={[0.66, 0.18, 0.44]} radius={0.04} smoothness={2} position={[-0.26, 0.09, 0]} castShadow receiveShadow>
          <FlashToonMaterial color={shirt} />
          <FlashOutline thickness={0.022} />
        </RoundedBox>

        {/* Left Arm — clears outer torso side cleanly, bends up at elbow, rests ON TOP of chest */}
        <ToonLimb from={[-0.46, 0.125, -0.215]} to={[-0.36, 0.125, -0.305]} rStart={0.088} rEnd={0.078} color={shirt} outline={0.018} />
        <ToonLimb from={[-0.36, 0.125, -0.305]} to={[-0.21, 0.215, -0.305]} rStart={0.06} rEnd={0.055} color={skin} capStart={false} outline={0.018} />
        <ToonLimb from={[-0.21, 0.215, -0.305]} to={[-0.25, 0.232, -0.055]} rStart={0.054} rEnd={0.047} color={skin} outline={0.018} />
        <RoundedBox args={[0.092, 0.044, 0.105]} radius={0.016} smoothness={2} position={[-0.255, 0.234, 0.008]} castShadow>
          <FlashToonMaterial color={skin} />
          <FlashOutline thickness={0.016} />
        </RoundedBox>

        {/* Right Arm — clears outer torso side cleanly, bends up at elbow, rests ON TOP of chest */}
        <ToonLimb from={[-0.46, 0.125, 0.215]} to={[-0.36, 0.125, 0.305]} rStart={0.088} rEnd={0.078} color={shirt} outline={0.018} />
        <ToonLimb from={[-0.36, 0.125, 0.305]} to={[-0.19, 0.218, 0.305]} rStart={0.06} rEnd={0.055} color={skin} capStart={false} outline={0.018} />
        <ToonLimb from={[-0.19, 0.218, 0.305]} to={[-0.14, 0.236, 0.055]} rStart={0.054} rEnd={0.047} color={skin} outline={0.018} />
        <RoundedBox args={[0.092, 0.044, 0.105]} radius={0.016} smoothness={2} position={[-0.14, 0.238, -0.01]} castShadow>
          <FlashToonMaterial color={skin} />
          <FlashOutline thickness={0.016} />
        </RoundedBox>

        {/* Neck + Crew-Neck Collar */}
        <ToonLimb from={[-0.56, 0.1, 0]} to={[-0.73, 0.165, 0]} rStart={0.074} rEnd={0.068} color={skin} capStart={false} capEnd={false} outline={0.018} />
        <mesh position={[-0.585, 0.108, 0]} rotation={[0, Math.PI / 2, -0.36]} castShadow>
          <torusGeometry args={[0.082, 0.018, 10, 20]} />
          <FlashToonMaterial color="#3d6653" />
          <FlashOutline thickness={0.013} />
        </mesh>

        {/* Sculpted Dimensional Head + 3D Facial Features + Layered Straight Brown Hair + Crown Headphones */}
        <group ref={headGroupRef} position={[-0.84, 0.25, 0]} rotation={[0, 0, -0.36]}>
          {/* Tapered Oval Cranium & Jawline (flat built-in blue eyes during day, clean skin + closed eyelids at night) */}
          <mesh geometry={sculptedHeadGeo} castShadow receiveShadow>
            <FlashToonMaterial
              key={isNight ? "night-head" : "day-head"}
              map={isNight ? null : dayFaceTexture}
              color={isNight ? skin : "#ffffff"}
            />
            <FlashOutline thickness={0.022} />
          </mesh>

          {/* Subtle 3D Ears peeking behind headphone pads */}
          {[-1, 1].map((side) => (
            <RoundedBox
              key={side}
              args={[0.085, 0.055, 0.032]}
              radius={0.014}
              smoothness={2}
              position={[0.01, -0.015, side * 0.192]}
              castShadow
            >
              <FlashToonMaterial color="#f5cfa9" />
              <FlashOutline thickness={0.014} />
            </RoundedBox>
          ))}

          {/* 3D Sculpted Nose Bridge & Tip */}
          <RoundedBox
            args={[0.072, 0.042, 0.034]}
            radius={0.014}
            smoothness={2}
            position={[0.042, 0.186, 0]}
            rotation={[0, 0, 0.24]}
            castShadow
          >
            <FlashToonMaterial color="#f8d2b6" />
            <FlashOutline thickness={0.011} />
          </RoundedBox>

          {/* Nighttime Peaceful Closed Sleeping Eyes (Daytime blue eyes are flat-baked right into the head texture!) */}
          {isNight
            ? [-1, 1].map((side) => (
                <group key={side} position={[-0.026, 0.168, side * 0.07]} rotation={[side * 0.34, 0, 0]}>
                  <mesh geometry={closedEyeGeo}>
                    <meshBasicMaterial color={FLASH_INK} />
                  </mesh>
                </group>
              ))
            : null}

          {/* 3D Sculpted Eyebrows */}
          {[-1, 1].map((side) => (
            <RoundedBox
              key={side}
              args={[0.022, 0.018, 0.068]}
              radius={0.007}
              smoothness={2}
              position={[-0.086, 0.172, side * 0.072]}
              rotation={[side * 0.34, side * 0.06, 0.08]}
              castShadow
            >
              <FlashToonMaterial color={hair} />
              <FlashOutline thickness={0.008} />
            </RoundedBox>
          ))}

          {/* Subtle Warm Cheek Blush (only separate at night since day blush is baked into dayFaceTexture) */}
          {isNight
            ? [-1, 1].map((side) => (
                <mesh
                  key={side}
                  position={[0.058, 0.141, side * 0.112]}
                  rotation={[-Math.PI / 2 + side * 0.58, 0, 0]}
                >
                  <circleGeometry args={[0.025, 16]} />
                  <meshBasicMaterial color="#f09086" transparent opacity={0.24} depthWrite={false} />
                </mesh>
              ))
            : null}

          {/* Crisp Light Smirk */}
          <mesh geometry={smirkGeometry}>
            <meshBasicMaterial color={FLASH_INK} />
          </mesh>

          {/* Sculpted Back & Crown Hair Cap */}
          <mesh geometry={hairCapGeo} castShadow>
            <FlashToonMaterial color={hair} />
            <FlashOutline thickness={0.02} />
          </mesh>

          {/* Dimensional Layered Straight Hair Swoop Across Forehead */}
          <RoundedBox
            args={[0.105, 0.048, 0.25]}
            radius={0.016}
            smoothness={2}
            position={[-0.165, 0.155, -0.015]}
            rotation={[0.08, 0.12, 0.56]}
            castShadow
          >
            <FlashToonMaterial color={hair} />
            <FlashOutline thickness={0.016} />
          </RoundedBox>
          <RoundedBox
            args={[0.082, 0.04, 0.16]}
            radius={0.014}
            smoothness={2}
            position={[-0.195, 0.132, 0.075]}
            rotation={[-0.18, -0.1, 0.42]}
            castShadow
          >
            <FlashToonMaterial color="#593d2b" />
            <FlashOutline thickness={0.014} />
          </RoundedBox>
          <RoundedBox
            args={[0.095, 0.046, 0.15]}
            radius={0.015}
            smoothness={2}
            position={[-0.228, 0.07, -0.05]}
            rotation={[0.1, 0.06, 0.15]}
            castShadow
          >
            <FlashToonMaterial color={hair} />
            <FlashOutline thickness={0.015} />
          </RoundedBox>

          {/* Clean Sideburns / Temple Hair */}
          {[-0.182, 0.182].map((z) => (
            <RoundedBox
              key={z}
              args={[0.115, 0.068, 0.036]}
              radius={0.01}
              smoothness={2}
              position={[-0.075, 0.055, z]}
              castShadow
            >
              <FlashToonMaterial color={hair} />
              <FlashOutline thickness={0.014} />
            </RoundedBox>
          ))}

          {/* Over-the-Crown Headphones (snug to sculpted head, completely clear of eyes!) */}
          <mesh geometry={headbandGeometry} castShadow>
            <FlashToonMaterial color={hpPrimary} />
            <FlashOutline thickness={0.018} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[0.0, 0.005, side * 0.212]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.092, 0.092, 0.044, 20]} />
                <FlashToonMaterial color={hpPad} />
                <FlashOutline thickness={0.018} />
              </mesh>
              <mesh position={[0, 0, side * 0.028]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.04, 20]} />
                <FlashToonMaterial color={hpPrimary} />
                <FlashOutline thickness={0.018} />
              </mesh>
            </group>
          ))}
        </group>

        {isNight ? (
          <FlashSleepZzz position={[-0.86, 0.54, 0]} />
        ) : (
          <FlashMusicNotes position={[-0.86, 0.54, 0]} />
        )}
      </group>
    </group>
  );
}
