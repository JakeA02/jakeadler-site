"use client";

import React from "react";
import { motion } from "motion/react";
import { ROOM_ITEM_MAP, type RoomItemId } from "@/content/apartment";
import { INK, iso, isoQuad } from "./iso";
import { InteractiveItem, IsoBox } from "./IsoPrimitives";

type CouchJakeProps = {
  hoveredId: RoomItemId | null;
  selectedId: RoomItemId | null;
  discovered: Set<RoomItemId>;
  onHover: (id: RoomItemId | null) => void;
  onSelect: (id: RoomItemId) => void;
};

/**
 * Centerpiece of Jake's NYC Apartment:
 * A plush deep-navy isometric couch sitting right on top of the center woven rug,
 * with Jake lounging comfortably, wearing over-ear headphones, lightly smirking &
 * gently nodding his head to music with cartoon notes floating out of the earcups.
 */
export function CouchJakeItem({
  hoveredId,
  selectedId,
  discovered,
  onHover,
  onSelect,
}: CouchJakeProps) {
  const meta = ROOM_ITEM_MAP.music;
  const isHovered = hoveredId === "music";
  const isSelected = selectedId === "music";
  const isDiscovered = discovered.has("music");

  // Center of the sofa seat cushion along the exact 2:1 isometric axis (-26.565 deg)
  const couchCenter = iso(4.72, 5.22, 1.12);
  const notesOrigin = iso(4.55, 4.35, 1.75);

  return (
    <InteractiveItem
      id="music"
      label={meta.title}
      badge={meta.badge}
      accent={meta.accent}
      anchor={meta.anchor}
      isHovered={isHovered}
      isSelected={isSelected}
      isDiscovered={isDiscovered}
      onHoverChange={(h) => onHover(h ? "music" : hoveredId === "music" ? null : hoveredId)}
      onSelect={() => onSelect("music")}
    >
      {/* Subtle grounded shadow on the carpet under the couch */}
      <polygon
        points={isoQuad([3.45, 3.7, 0.05], [5.45, 3.7, 0.05], [5.45, 6.85, 0.05], [3.45, 6.85, 0.05])}
        fill="rgba(28, 20, 44, 0.2)"
      />

      {/* Short Tapered Wooden Sofa Feet */}
      {[
        [3.65, 3.85],
        [5.1, 3.85],
        [3.65, 6.5],
        [5.1, 6.5],
      ].map(([fx, fy], i) => (
        <IsoBox
          key={i}
          x={fx}
          y={fy}
          z={0.04}
          dx={0.18}
          dy={0.18}
          dz={0.28}
          top="#9a5c32"
          left="#6b3e1f"
          right="#824d29"
          strokeWidth={1.8}
        />
      ))}

      {/* === PLUSH DEEP-NAVY SOFA FRAME === */}
      {/* Sofa Base Deck */}
      <IsoBox
        x={3.55}
        y={3.75}
        z={0.3}
        dx={1.75}
        dy={2.95}
        dz={0.48}
        top="#2b4578"
        left="#1b2d52"
        right="#223863"
        strokeWidth={2.5}
      />

      {/* Plush High Backrest along x = 3.55..4.08 */}
      <IsoBox
        x={3.55}
        y={3.75}
        z={0.78}
        dx={0.55}
        dy={2.95}
        dz={1.22}
        top="#3b5a96"
        left="#1e3159"
        right="#2c467a"
        highlightTop
        strokeWidth={2.5}
      />

      {/* Back Cushions */}
      <IsoBox
        x={4.02}
        y={4.08}
        z={0.96}
        dx={0.26}
        dy={1.12}
        dz={0.98}
        top="#4263a3"
        left="#243b69"
        right="#34518a"
        strokeWidth={2.1}
      />
      <IsoBox
        x={4.02}
        y={5.28}
        z={0.96}
        dx={0.26}
        dy={1.12}
        dz={0.98}
        top="#4263a3"
        left="#243b69"
        right="#34518a"
        strokeWidth={2.1}
      />

      {/* Upper-Right Armrest (y = 3.75..4.12) */}
      <IsoBox
        x={3.55}
        y={3.75}
        z={0.78}
        dx={1.75}
        dy={0.38}
        dz={0.74}
        top="#3e5d9c"
        left="#1e3159"
        right="#2d477d"
        highlightTop
        strokeWidth={2.4}
      />

      {/* Two Plush Seat Cushions */}
      <IsoBox
        x={4.1}
        y={4.12}
        z={0.78}
        dx={1.25}
        dy={1.12}
        dz={0.3}
        top="#4466a8"
        left="#223763"
        right="#314e87"
        strokeWidth={2.2}
      />
      <IsoBox
        x={4.1}
        y={5.26}
        z={0.78}
        dx={1.25}
        dy={1.12}
        dz={0.3}
        top="#4466a8"
        left="#223763"
        right="#314e87"
        strokeWidth={2.2}
      />

      {/* === JAKE LAYING FLAT ON HIS BACK ALONG THE COUCH (-26.565° EXACT SEAT AXIS) ===
          Local coords inside this group:
          +X = toward upper-right pillow/head, -X = toward lower-left feet
          -Y = upward (chest front & face looking up), +Y = into the cushion */}
      <g
        transform={`translate(${couchCenter.x}, ${couchCenter.y}) rotate(-26.565)`}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* Mustard Throw Pillow Propped Under Jake's Head */}
        <ellipse
          cx={42}
          cy={-4}
          rx={19}
          ry={11}
          transform="rotate(-14 42 -4)"
          fill="#fbbf24"
          stroke={INK}
          strokeWidth={2.5}
        />

        {/* === LEGS (Solid Slate-Charcoal Pants) Laying Straight Along Cushion === */}
        {/* Back Leg */}
        <path
          d="M -12 -12 L -56 -11 C -60 -11, -60 -1, -56 -1 L -12 -2 Z"
          fill="#334155"
          stroke={INK}
          strokeWidth={2.5}
        />
        {/* Back Foot (Solid White Sock pointing up) */}
        <ellipse
          cx={-58}
          cy={-9}
          rx={5.5}
          ry={9.5}
          transform="rotate(-10 -58 -9)"
          fill="#f8fafc"
          stroke={INK}
          strokeWidth={2.3}
        />

        {/* Front Leg */}
        <path
          d="M -10 -7 L -54 -4 C -58 -4, -58 7, -54 7 L -10 5 Z"
          fill="#334155"
          stroke={INK}
          strokeWidth={2.6}
        />
        {/* Front Foot (Solid White Sock pointing up) */}
        <ellipse
          cx={-56}
          cy={-1}
          rx={5.5}
          ry={10}
          transform="rotate(-6 -56 -1)"
          fill="#f8fafc"
          stroke={INK}
          strokeWidth={2.3}
        />

        {/* === TORSO (Solid Crisp White T-Shirt) Laying Flat on His Back === */}
        <motion.g
          animate={{ y: [0, -1, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Back/Far Arm folded up onto chest */}
          <path
            d="M 18 -13 C 10 -22, 0 -22, -4 -14"
            fill="none"
            stroke={INK}
            strokeWidth={11.5}
          />
          <path
            d="M 18 -13 C 10 -22, 0 -22, -4 -14"
            fill="none"
            stroke="#fde4d2"
            strokeWidth={6.5}
          />

          {/* Solid White T-Shirt Torso */}
          <path
            d="M -14 -14 L 22 -16 C 28 -16, 29 5, 22 6 L -14 5 C -18 5, -18 -14, -14 -14 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth={2.6}
          />
          {/* Short T-Shirt Sleeve on Front Shoulder */}
          <path
            d="M 22 -12 L 10 -12 L 10 -1 L 22 -1 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth={2.3}
          />

          {/* Front Arm Resting Comfortably Right on His Chest */}
          <path
            d="M 14 -5 C 6 -2, 0 -2, -2 -7 C -3 -11, 4 -15, 11 -14"
            fill="none"
            stroke={INK}
            strokeWidth={12}
          />
          <path
            d="M 14 -5 C 6 -2, 0 -2, -2 -7 C -3 -11, 4 -15, 11 -14"
            fill="none"
            stroke="#fde4d2"
            strokeWidth={7}
          />
          {/* Relaxed Hands Resting Together on Chest */}
          <ellipse cx={11} cy={-15} rx={5} ry={3.8} fill="#fde4d2" stroke={INK} strokeWidth={2.1} />
          <ellipse cx={4} cy={-16} rx={4.6} ry={3.5} fill="#fde4d2" stroke={INK} strokeWidth={2.1} />
        </motion.g>

        {/* === NECK + HEAD (Inline With Spine — Zero Neck Twist!) === */}
        {/* Short Neck Connecting Collar Directly to Head */}
        <rect x={23} y={-13} width={11} height={11} rx={4} fill="#fde4d2" stroke={INK} strokeWidth={2.3} />

        {/* Head Resting on Pillow, Gently Nodding to the Beat */}
        <motion.g
          transform="translate(40, -14)"
          style={{ transformOrigin: "-9px 4px" }}
          animate={{ rotate: [-14, -8, -14] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Head Base (White/Fair Skin, Natural Oval Along Spine: +X = crown, -Y = face looking up) */}
          <ellipse cx={0} cy={0} rx={16.5} ry={15} fill="#fde4d2" stroke={INK} strokeWidth={2.6} />

          {/* Straight Brown Hair (Clean Straight Crown + Neat Forehead Fringe, Zero Curls) */}
          <path
            d="M -6 -13 L 10 -14 C 17 -13, 19 -4, 17 6 C 15 12, 8 15, 2 14 C 5 8, 6 0, 5 -7 L -6 -10 Z"
            fill="#4e3524"
            stroke={INK}
            strokeWidth={2.5}
          />
          {/* Clean Straight Hair Part / Fringe Line */}
          <path d="M 3 -11 L -5 -10" stroke="#4e3524" strokeWidth={3.5} />

          {/* Relaxed Eye (Looking Upward While Chilling, With Subtle Blink) */}
          <motion.g
            animate={{ scaleX: [1, 1, 0.15, 1, 1] }}
            transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.92, 0.95, 0.98, 1] }}
            style={{ transformOrigin: "-3px -6px" }}
          >
            <circle cx={-3} cy={-6.5} r={2.3} fill={INK} />
            <circle cx={-3.6} cy={-7.3} r={0.8} fill="#ffffff" />
          </motion.g>
          {/* Straight Brown Eyebrow */}
          <line x1={1} y1={-10} x2={-5} y2={-10} stroke="#4e3524" strokeWidth={2} />

          {/* Small Cartoon Nose */}
          <path d="M -9 -9 Q -12 -11 -11 -7" fill="none" stroke={INK} strokeWidth={2} />

          {/* Light Relaxed Smirk (Aligned Naturally With His Face!) */}
          <path d="M -11 -2 Q -9 2 -5 1" fill="none" stroke={INK} strokeWidth={2.2} />

          {/* Glossy Over-Ear Headphones (Band Over Crown + Earcup Right Over Ear!) */}
          <path
            d="M 2 3 C 16 4, 21 -6, 12 -14"
            fill="none"
            stroke={INK}
            strokeWidth={7}
          />
          <path
            d="M 2 3 C 16 4, 21 -6, 12 -14"
            fill="none"
            stroke="#6366f1"
            strokeWidth={3.4}
          />
          <ellipse cx={2} cy={3} rx={7} ry={6.2} fill="#312e81" stroke={INK} strokeWidth={2.3} />
          <ellipse cx={2} cy={3} rx={4.4} ry={3.8} fill="#6366f1" stroke={INK} strokeWidth={1.6} />
          <circle cx={1} cy={1.8} r={1.3} fill="rgba(255,255,255,0.65)" />
        </motion.g>
      </g>

      {/* === FLOATING MUSIC NOTES RISING STRAIGHT UP FROM THE HEADPHONES === */}
      <g transform={`translate(${notesOrigin.x}, ${notesOrigin.y})`} pointerEvents="none">
        {[
          { char: "♪", startX: -8, startY: 0, endX: -26, endY: -48, delay: 0, color: "#6366f1" },
          { char: "♫", startX: 12, startY: -6, endX: 28, endY: -56, delay: 0.9, color: "#ec4899" },
          { char: "♪", startX: 0, startY: -10, endX: -12, endY: -64, delay: 1.8, color: "#0ea5a4" },
        ].map((note, idx) => (
          <motion.text
            key={idx}
            x={note.startX}
            y={note.startY}
            fontSize={19}
            fontWeight={800}
            fill={note.color}
            stroke={INK}
            strokeWidth={0.9}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.55 }}
            animate={{
              x: [0, (note.endX - note.startX) * 0.45, note.endX - note.startX],
              y: [0, (note.endY - note.startY) * 0.5, note.endY - note.startY],
              opacity: [0, 1, 1, 0],
              scale: [0.6, 1.1, 1, 0.85],
              rotate: [-10, 12, -8],
            }}
            transition={{
              duration: 2.7,
              delay: note.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
          >
            {note.char}
          </motion.text>
        ))}
      </g>

      {/* Lower-Left Front Armrest (y = 6.32..6.70) — rendered in front of feet for clean depth! */}
      <IsoBox
        x={3.55}
        y={6.32}
        z={0.78}
        dx={1.75}
        dy={0.38}
        dz={0.74}
        top="#3e5d9c"
        left="#1e3159"
        right="#2d477d"
        highlightTop
        strokeWidth={2.4}
      />
    </InteractiveItem>
  );
}
