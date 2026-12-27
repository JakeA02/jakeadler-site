"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls, RoundedBox } from "@react-three/drei";

/**
 * Generates a crisp, high-resolution cartoon face CanvasTexture for Jake:
 * white/fair skin, friendly relaxed eyes with catchlights, straight brown eyebrows,
 * subtle nose shadow, and a light confident smirk.
 */
function useJakeFaceTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Clean fair/white skin base
    ctx.fillStyle = "#fce0cc";
    ctx.fillRect(0, 0, 512, 512);

    // Very soft rosy cheeks
    const leftCheek = ctx.createRadialGradient(178, 290, 6, 178, 290, 40);
    leftCheek.addColorStop(0, "rgba(244, 151, 142, 0.34)");
    leftCheek.addColorStop(1, "rgba(244, 151, 142, 0)");
    ctx.fillStyle = leftCheek;
    ctx.fillRect(130, 245, 100, 95);

    const rightCheek = ctx.createRadialGradient(334, 290, 6, 334, 290, 40);
    rightCheek.addColorStop(0, "rgba(244, 151, 142, 0.34)");
    rightCheek.addColorStop(1, "rgba(244, 151, 142, 0)");
    ctx.fillStyle = rightCheek;
    ctx.fillRect(285, 245, 100, 95);

    // Straight brown eyebrows
    ctx.strokeStyle = "#4a3222";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(175, 208);
    ctx.quadraticCurveTo(205, 200, 232, 208);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(280, 208);
    ctx.quadraticCurveTo(307, 199, 337, 207);
    ctx.stroke();

    // Friendly dark cartoon eyes with glossy catchlights
    const drawEye = (cx: number, cy: number) => {
      ctx.fillStyle = "#241d2e";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main white shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 5, 4.8, 0, Math.PI * 2);
      ctx.fill();

      // Tiny secondary catchlight
      ctx.beginPath();
      ctx.arc(cx + 4, cy + 4.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(206, 246);
    drawEye(306, 246);

    // Light relaxed smirk (slightly raised on the right!)
    ctx.strokeStyle = "#3a2722";
    ctx.lineWidth = 8.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(222, 318);
    ctx.quadraticCurveTo(260, 334, 298, 308);
    ctx.stroke();

    // Tiny smirk dimple crease on the raised corner
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(298, 303);
    ctx.lineTo(304, 311);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** Creates a crisp cartoon musical note sprite texture (avoids Drei <Html> React 19 root unmount bug) */
function makeNoteTexture(symbol: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.font = "900 84px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#261E35";
  ctx.strokeText(symbol, 64, 68);
  ctx.fillStyle = color;
  ctx.fillText(symbol, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Floating animated music notes drifting straight up from the headphones */
function FloatingMusicNotes({ position }: { position: [number, number, number] }) {
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const notes = useMemo(
    () => [
      { tex: makeNoteTexture("♪", "#6366f1"), offset: 0, dx: -0.22, dz: 0.14 },
      { tex: makeNoteTexture("♫", "#ec4899"), offset: 0.33, dx: 0.18, dz: -0.1 },
      { tex: makeNoteTexture("♪", "#0ea5a4"), offset: 0.66, dx: -0.06, dz: 0.24 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    notes.forEach((n, idx) => {
      const sp = spriteRefs.current[idx];
      if (!sp) return;
      const cycle = ((t * 0.42 + n.offset) % 1 + 1) % 1;
      sp.position.x = n.dx * cycle + Math.sin(cycle * Math.PI * 2) * 0.08;
      sp.position.y = cycle * 1.1;
      sp.position.z = n.dz * cycle;
      const s = Math.sin(cycle * Math.PI);
      sp.scale.setScalar(0.18 + s * 0.2);
      sp.material.opacity = Math.min(1, s * 1.5);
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

/**
 * Jake laying flat on his back on the couch, arms folded calmly on his chest,
 * straight brown hair, fair skin, solid white tee & solid charcoal pants,
 * wearing chunky over-ear headphones and lightly nodding to the beat.
 */
function JakeCharacter3D() {
  const headGroupRef = useRef<THREE.Group | null>(null);
  const chestGroupRef = useRef<THREE.Group | null>(null);
  const faceTexture = useJakeFaceTexture();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Subtle, natural head nod along the pillow to a chill beat
    if (headGroupRef.current) {
      headGroupRef.current.rotation.z = -0.34 + Math.sin(t * 4.2) * 0.065;
    }
    // Very gentle calm breathing on chest + folded arms
    if (chestGroupRef.current) {
      chestGroupRef.current.position.y = Math.sin(t * 2.1) * 0.012;
    }
  });

  const skinColor = "#fce0cc";
  const hairColor = "#4a3222";
  const shirtColor = "#f8fafc";
  const pantsColor = "#334155";
  const sockColor = "#f1f5f9";
  const headphonePrimary = "#4f46e5";
  const headphoneDark = "#1e1b4b";

  return (
    // Sitting right on top of the sofa seat cushion (y = 0.66)
    // Oriented flat on his back along the X axis:
    // -X = head resting on pillow, +X = feet stretched out along couch
    <group position={[0.04, 0.72, 0.14]}>
      {/* === LEGS (Solid Charcoal Pants) Laying Straight Side-by-Side === */}
      <group position={[0.56, 0.04, 0]}>
        {/* Back/Left Leg */}
        <mesh position={[0, 0, -0.14]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <capsuleGeometry args={[0.105, 0.72, 12, 20]} />
          <meshStandardMaterial color={pantsColor} roughness={0.85} />
        </mesh>
        {/* Front/Right Leg */}
        <mesh position={[0, 0, 0.14]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <capsuleGeometry args={[0.105, 0.72, 12, 20]} />
          <meshStandardMaterial color={pantsColor} roughness={0.85} />
        </mesh>

        {/* Solid White Socks (Feet resting naturally upright!) */}
        <mesh position={[0.48, 0.05, -0.14]} rotation={[0, 0, -0.18]} castShadow>
          <capsuleGeometry args={[0.08, 0.14, 10, 16]} />
          <meshStandardMaterial color={sockColor} roughness={0.9} />
        </mesh>
        <mesh position={[0.48, 0.05, 0.14]} rotation={[0, 0, -0.12]} castShadow>
          <capsuleGeometry args={[0.08, 0.14, 10, 16]} />
          <meshStandardMaterial color={sockColor} roughness={0.9} />
        </mesh>
      </group>

      {/* Hips / Pelvis Connector (Solid Charcoal Pants) */}
      <RoundedBox args={[0.32, 0.22, 0.48]} radius={0.09} smoothness={4} position={[0.14, 0.04, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={pantsColor} roughness={0.85} />
      </RoundedBox>

      {/* === TORSO + ARMS RESTING ON CHEST (Solid Crisp White T-Shirt) === */}
      <group ref={chestGroupRef}>
        {/* Torso Laying Flat on Back */}
        <RoundedBox
          args={[0.72, 0.25, 0.52]}
          radius={0.11}
          smoothness={5}
          position={[-0.25, 0.07, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={shirtColor} roughness={0.82} />
        </RoundedBox>

        {/* Left & Right Short T-Shirt Sleeves at Shoulders */}
        <mesh position={[-0.44, 0.05, -0.3]} rotation={[0.2, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.095, 0.16, 10, 16]} />
          <meshStandardMaterial color={shirtColor} roughness={0.82} />
        </mesh>
        <mesh position={[-0.44, 0.05, 0.3]} rotation={[-0.2, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.095, 0.16, 10, 16]} />
          <meshStandardMaterial color={shirtColor} roughness={0.82} />
        </mesh>

        {/* === LEFT ARM (Upper arm along left side, forearm resting across chest!) === */}
        <mesh position={[-0.26, 0.07, -0.33]} rotation={[0.15, 0.12, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.068, 0.24, 10, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>
        <mesh position={[-0.18, 0.19, -0.14]} rotation={[1.22, 0.12, -0.35]} castShadow>
          <capsuleGeometry args={[0.062, 0.26, 10, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>
        {/* Left Hand resting on chest */}
        <mesh position={[-0.22, 0.23, 0.04]} castShadow>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>

        {/* === RIGHT ARM (Upper arm along right side, forearm resting across chest!) === */}
        <mesh position={[-0.26, 0.07, 0.33]} rotation={[-0.15, -0.12, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.068, 0.24, 10, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>
        <mesh position={[-0.11, 0.21, 0.15]} rotation={[-1.22, -0.12, -0.3]} castShadow>
          <capsuleGeometry args={[0.062, 0.26, 10, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>
        {/* Right Hand resting calmly over chest */}
        <mesh position={[-0.14, 0.25, -0.03]} castShadow>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>
      </group>

      {/* === NECK (Connects Torso Straight Into Head — Zero Twist!) === */}
      <mesh position={[-0.64, 0.1, 0]} rotation={[0, 0, Math.PI / 2 - 0.18]} castShadow>
        <cylinderGeometry args={[0.08, 0.095, 0.18, 16]} />
        <meshStandardMaterial color={skinColor} roughness={0.7} />
      </mesh>

      {/* === HEAD RESTING ON PILLOW (Gently Nodding to the Beat!) === */}
      {/* Rotated so face looks straight UP toward the ceiling (+Y) and slightly forward toward his feet/camera! */}
      <group
        ref={headGroupRef}
        position={[-0.86, 0.24, 0]}
        rotation={[0, 0, -0.34]}
      >
        {/* Head Sphere: Rz(+90°) puts canvas center (+X) -> UP (+Y), forehead (+Y) -> crown (-X), chin (-Y) -> chest (+X)! */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <sphereGeometry args={[0.255, 32, 32]} />
          <meshStandardMaterial map={faceTexture} roughness={0.68} />
        </mesh>

        {/* Cute 3D Cartoon Nose */}
        <mesh position={[0.02, 0.255, 0]} castShadow>
          <sphereGeometry args={[0.034, 14, 14]} />
          <meshStandardMaterial color="#f5cbb0" roughness={0.65} />
        </mesh>

        {/* Ears (tucked right under the headphone cups) */}
        <mesh position={[0.01, 0.01, -0.245]} castShadow>
          <sphereGeometry args={[0.055, 14, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.01, 0.01, 0.245]} castShadow>
          <sphereGeometry args={[0.055, 14, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.7} />
        </mesh>

        {/* === STRAIGHT BROWN HAIR (Covers crown -X & back of head -Y, leaving face +Y completely clear!) === */}
        <group>
          {/* Main Straight Hair Cap rotated so pole points to crown (-X) and slightly back (-Y) */}
          <mesh position={[-0.025, -0.025, 0]} rotation={[0, 0, Math.PI / 2 + 0.42]} castShadow>
            <sphereGeometry args={[0.264, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={hairColor} roughness={0.82} />
          </mesh>
          {/* Clean Straight Fringe Across Forehead */}
          <RoundedBox
            args={[0.12, 0.055, 0.34]}
            radius={0.025}
            smoothness={4}
            position={[-0.145, 0.195, 0.0]}
            rotation={[0, 0, 0.58]}
            castShadow
          >
            <meshStandardMaterial color={hairColor} roughness={0.82} />
          </RoundedBox>
          {/* Neat Straight Sideburns on Left & Right */}
          <RoundedBox
            args={[0.12, 0.09, 0.05]}
            radius={0.02}
            smoothness={3}
            position={[-0.08, 0.05, -0.23]}
            castShadow
          >
            <meshStandardMaterial color={hairColor} roughness={0.82} />
          </RoundedBox>
          <RoundedBox
            args={[0.12, 0.09, 0.05]}
            radius={0.02}
            smoothness={3}
            position={[-0.08, 0.05, 0.23]}
            castShadow
          >
            <meshStandardMaterial color={hairColor} roughness={0.82} />
          </RoundedBox>
        </group>

        {/* === CHUNKY GLOSSY OVER-EAR HEADPHONES === */}
        <group>
          {/* Curved Headband Wrapping Cleanly Over the Top/Crown (-X) */}
          <mesh position={[-0.02, 0.01, 0]} rotation={[0, Math.PI / 2, Math.PI / 2]} castShadow>
            <torusGeometry args={[0.285, 0.032, 14, 32, Math.PI]} />
            <meshStandardMaterial color={headphonePrimary} roughness={0.35} metalness={0.15} />
          </mesh>

          {/* Left Over-Ear Cup + Soft Cushion Pad */}
          <group position={[0.01, 0.01, -0.275]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.105, 0.105, 0.055, 24]} />
              <meshStandardMaterial color={headphoneDark} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, -0.032]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.088, 0.098, 0.045, 24]} />
              <meshStandardMaterial color={headphonePrimary} roughness={0.3} metalness={0.2} />
            </mesh>
          </group>

          {/* Right Over-Ear Cup + Soft Cushion Pad */}
          <group position={[0.01, 0.01, 0.275]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.105, 0.105, 0.055, 24]} />
              <meshStandardMaterial color={headphoneDark} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.098, 0.088, 0.045, 24]} />
              <meshStandardMaterial color={headphonePrimary} roughness={0.3} metalness={0.2} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Floating Music Notes Rising From Headphones */}
      <FloatingMusicNotes position={[-0.86, 0.56, 0]} />
    </group>
  );
}

/** Cozy Plush Deep-Navy 3D Sofa Sitting on a Woven Rug */
function PlushNavyCouch3D() {
  const sofaBase = "#213663";
  const sofaCushion = "#2d4882";
  const sofaAccent = "#365599";
  const woodLeg = "#8a532d";

  return (
    <group>
      {/* Cozy Woven Area Rug Underneath */}
      <RoundedBox args={[4.4, 0.04, 3.1]} radius={0.02} smoothness={2} position={[0, 0.02, 0.2]} receiveShadow>
        <meshStandardMaterial color="#2799a8" roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[3.9, 0.045, 2.6]} radius={0.02} smoothness={2} position={[0, 0.024, 0.2]} receiveShadow>
        <meshStandardMaterial color="#fff5e1" roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[3.25, 0.05, 1.98]} radius={0.02} smoothness={2} position={[0, 0.028, 0.2]} receiveShadow>
        <meshStandardMaterial color="#e86b48" roughness={0.95} />
      </RoundedBox>

      {/* Four Tapered Oak Sofa Legs */}
      {[
        [-1.32, 0.12, -0.45],
        [1.32, 0.12, -0.45],
        [-1.32, 0.12, 0.52],
        [1.32, 0.12, 0.52],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.045, 0.24, 14]} />
          <meshStandardMaterial color={woodLeg} roughness={0.7} />
        </mesh>
      ))}

      {/* Sofa Base Platform */}
      <RoundedBox args={[3.0, 0.28, 1.24]} radius={0.08} smoothness={4} position={[0, 0.34, 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color={sofaBase} roughness={0.85} />
      </RoundedBox>

      {/* High Backrest Frame */}
      <RoundedBox args={[3.0, 1.05, 0.3]} radius={0.1} smoothness={4} position={[0, 0.92, -0.46]} castShadow receiveShadow>
        <meshStandardMaterial color={sofaBase} roughness={0.85} />
      </RoundedBox>

      {/* 3 Plush Seat Cushions */}
      {[-0.84, 0, 0.84].map((x) => (
        <RoundedBox
          key={x}
          args={[0.82, 0.22, 0.96]}
          radius={0.09}
          smoothness={5}
          position={[x, 0.57, 0.14]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={sofaCushion} roughness={0.88} />
        </RoundedBox>
      ))}

      {/* 3 Plush Back Cushions */}
      {[-0.84, 0, 0.84].map((x) => (
        <RoundedBox
          key={x}
          args={[0.8, 0.66, 0.24]}
          radius={0.1}
          smoothness={5}
          position={[x, 1.0, -0.26]}
          rotation={[-0.1, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={sofaAccent} roughness={0.88} />
        </RoundedBox>
      ))}

      {/* Left & Right Rounded Armrests */}
      <RoundedBox args={[0.3, 0.62, 1.24]} radius={0.11} smoothness={5} position={[-1.38, 0.72, 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color={sofaCushion} roughness={0.85} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.62, 1.24]} radius={0.11} smoothness={5} position={[1.38, 0.72, 0.04]} castShadow receiveShadow>
        <meshStandardMaterial color={sofaCushion} roughness={0.85} />
      </RoundedBox>

      {/* Warm Mustard-Gold Throw Pillow Supporting Jake's Head */}
      <RoundedBox
        args={[0.48, 0.22, 0.54]}
        radius={0.1}
        smoothness={5}
        position={[-0.95, 0.77, 0.14]}
        rotation={[0, 0, -0.35]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#fbbf24" roughness={0.88} />
      </RoundedBox>
    </group>
  );
}

export function CouchTestScene({ embedded = false }: { embedded?: boolean }) {
  return (
    <div
      className={
        embedded
          ? "relative h-full w-full overflow-hidden"
          : "relative flex h-[100dvh] w-full flex-col overflow-hidden"
      }
      style={{
        background: "radial-gradient(circle at 50% 28%, #e4f4ff 0%, #bae4fc 58%, #93d0f7 100%)",
      }}
    >
      {/* Minimal QC Banner */}
      {!embedded ? (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4">
          <div className="pointer-events-auto rounded-full border-2 border-[#261E35] bg-white/95 px-4 py-1.5 text-xs font-bold text-[#261E35] shadow-[0_3px_0_#261E35]">
            3D Code Test — Jake on Couch (Drag to orbit · Scroll to zoom)
          </div>
        </header>
      ) : null}

      <Canvas
        shadows
        dpr={[1, 2]}
        orthographic
        camera={{ position: [8.5, 7.5, 8.5], zoom: embedded ? 76 : 115, near: 0.1, far: 100 }}
      >
        {/* Warm Daytime Lighting */}
        <ambientLight intensity={0.72} color="#fff7eb" />
        <hemisphereLight args={["#dff4ff", "#d49b5a", 0.55]} />
        <directionalLight
          position={[6, 12, 7]}
          intensity={1.35}
          color="#fff3dc"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0004}
        />
        {/* Soft cool rim light for clean 3D separation */}
        <directionalLight position={[-6, 5, -6]} intensity={0.45} color="#a5d8ff" />

        {/* Warm Hardwood Floor Patch */}
        <RoundedBox args={[6.4, 0.3, 5.2]} radius={0.08} smoothness={3} position={[0, -0.15, 0.1]} receiveShadow>
          <meshStandardMaterial color="#e8b366" roughness={0.78} />
        </RoundedBox>

        {/* Plush Navy Couch + Jake Laying on Back */}
        <group position={[0, 0, 0]}>
          <PlushNavyCouch3D />
          <JakeCharacter3D />
        </group>

        <ContactShadows position={[0, 0.01, 0.1]} opacity={0.34} scale={8} blur={2.2} far={3} />

        <OrbitControls
          makeDefault
          target={[0, 0.65, 0.1]}
          enablePan={false}
          minZoom={65}
          maxZoom={210}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.25}
        />
      </Canvas>
    </div>
  );
}
