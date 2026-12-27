"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ROOM_ITEM_MAP } from "@/content/apartment";
import { INK, iso } from "./iso";

type DjangoPetProps = {
  isHovered: boolean;
  isSelected: boolean;
  isDiscovered: boolean;
  speech: string | null;
  treatBurstKey: number;
  onHoverChange: (hovered: boolean) => void;
  onSelect: () => void;
};

/**
 * Stationary, relaxed Flash-era Webkinz/Club Penguin version of Django
 * chilling happily on the rug right at Jake's feet in front of the couch!
 * Modeled on Jake's dog: warm chestnut coat, dark charcoal muzzle,
 * semi-folded ears, white chest patch, dark collar + shiny sky-blue bone tag.
 */
export function DjangoPet({
  isHovered,
  isSelected,
  isDiscovered,
  speech,
  treatBurstKey,
  onHoverChange,
  onSelect,
}: DjangoPetProps) {
  // Positioned right on the woven rug at Jake's feet
  const screen = iso(5.65, 6.45, 0.06);
  const meta = ROOM_ITEM_MAP.django;
  const active = isHovered || isSelected;

  return (
    <g
      transform={`translate(${screen.x}, ${screen.y})`}
      role="button"
      tabIndex={0}
      aria-label="Inspect Django chilling at Jake's feet"
      data-room-item="django"
      className="cursor-pointer outline-none"
      onPointerEnter={() => onHoverChange(true)}
      onPointerLeave={() => onHoverChange(false)}
      onFocus={() => onHoverChange(true)}
      onBlur={() => onHoverChange(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onSelect();
        }
      }}
    >
      {/* Cozy Grounded Rug Shadow */}
      <ellipse cx={2} cy={6} rx={42} ry={17} fill="rgba(28, 20, 44, 0.24)" />

      <motion.g
        animate={{
          y: active ? -5 : 0,
          scale: isSelected ? 1.06 : isHovered ? 1.04 : 1,
        }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 420, damping: 22 }}
        style={{
          filter: active
            ? "drop-shadow(0 0 8px rgba(255,255,255,0.95)) drop-shadow(0 6px 12px rgba(217,107,39,0.45))"
            : undefined,
        }}
      >
        {/* Fluffy Tail Wagging Happily Behind Him */}
        <motion.path
          d="M -29 -12 C -46 -18, -50 -34, -39 -40 C -31 -43, -27 -33, -32 -25"
          fill="#a8552a"
          stroke={INK}
          strokeWidth={2.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transformOrigin: "-29px -12px" }}
          animate={{ rotate: active ? [-16, 20, -16] : [-7, 11, -7] }}
          transition={{ duration: active ? 0.32 : 0.95, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Relaxed Lying-Down Hind Haunch */}
        <ellipse cx={-18} cy={-8} rx={19} ry={14} fill="#9e4d24" stroke={INK} strokeWidth={2.6} />

        {/* Chilling Lounging Body (subtle calm breathing) */}
        <motion.g
          animate={{ scaleY: [1, 1.03, 1] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "0px 4px" }}
        >
          <path
            d="M -30 -8 C -30 -28, -10 -34, 14 -30 C 26 -27, 30 -12, 24 0 C 16 8, -22 8, -30 -8 Z"
            fill="#b85d2d"
            stroke={INK}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          {/* Warm Back Highlight */}
          <path
            d="M -18 -23 C -8 -29, 6 -29, 14 -25"
            fill="none"
            stroke="#d97b43"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.7}
          />
          {/* Signature White Chest Fur Patch */}
          <path
            d="M 6 -24 C 17 -24, 24 -14, 22 -3 C 16 2, 7 1, 4 -6 C 2 -14, 2 -21, 6 -24 Z"
            fill="#fff9f0"
            stroke={INK}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </motion.g>

        {/* Front Paws Stretched Out Forward on the Rug (classic chilling dog!) */}
        <path
          d="M 10 -4 L 34 2 C 39 3, 39 11, 33 11 L 8 7 Z"
          fill="#c76835"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <ellipse cx={34} cy={7} rx={7} ry={4.2} fill="#fff5e6" stroke={INK} strokeWidth={2.1} />

        <path
          d="M 0 0 L 22 8 C 27 10, 26 17, 20 17 L -2 10 Z"
          fill="#b85d2d"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <ellipse cx={22} cy={13} rx={7.5} ry={4.3} fill="#fff5e6" stroke={INK} strokeWidth={2.1} />

        {/* Dark Collar + Signature Sky-Blue Bone Tag */}
        <path
          d="M 2 -28 C 12 -22, 24 -23, 28 -28"
          fill="none"
          stroke="#2c3347"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        <path
          d="M 2 -28 C 12 -22, 24 -23, 28 -28"
          fill="none"
          stroke={INK}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
        <g transform="translate(20, -18) rotate(8)">
          <circle cx={0} cy={-3.2} r={1.8} fill="#fbbf24" stroke={INK} strokeWidth={1.2} />
          <rect x={-6.5} y={-1.8} width={13} height={5.5} rx={2.7} fill="#38bdf8" stroke={INK} strokeWidth={1.8} />
          <circle cx={-6} cy={-1.2} r={2.3} fill="#38bdf8" stroke={INK} strokeWidth={1.6} />
          <circle cx={-6} cy={3.2} r={2.3} fill="#38bdf8" stroke={INK} strokeWidth={1.6} />
          <circle cx={6} cy={-1.2} r={2.3} fill="#38bdf8" stroke={INK} strokeWidth={1.6} />
          <circle cx={6} cy={3.2} r={2.3} fill="#38bdf8" stroke={INK} strokeWidth={1.6} />
          <rect x={-5} y={-1} width={10} height={3.8} rx={1.8} fill="#38bdf8" />
        </g>

        {/* Happy Head Resting Upright & Looking Cheerful */}
        <g transform="translate(15, -43)">
          {/* Back Folded Ear */}
          <path
            d="M -16 -12 C -24 -22, -13 -31, -4 -20 L -7 -9 Z"
            fill="#8c421e"
            stroke={INK}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <ellipse cx={0} cy={0} rx={20} ry={17.5} fill="#c46633" stroke={INK} strokeWidth={2.7} />
          <ellipse cx={-3} cy={-7} rx={10} ry={5.5} fill="#dc7d46" opacity={0.6} />

          {/* Front Semi-Folded Ear */}
          <motion.path
            d="M -15 -9 C -26 -16, -26 2, -15 6 C -10 7, -9 -4, -11 -9 Z"
            fill="#a44f24"
            stroke={INK}
            strokeWidth={2.5}
            strokeLinejoin="round"
            style={{ transformOrigin: "-13px -9px" }}
            animate={{ rotate: active ? [-6, 6, -6] : [0, 3, 0] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Signature Dark Charcoal-Black Muzzle */}
          <path
            d="M 7 -5 C 20 -7, 28 0, 26 7 C 23 13, 9 14, 3 9 C 0 4, 2 -3, 7 -5 Z"
            fill="#2d2933"
            stroke={INK}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <ellipse cx={24} cy={0} rx={5.5} ry={4.2} fill="#18151f" stroke={INK} strokeWidth={1.7} />
          <ellipse cx={23} cy={-1.3} rx={2} ry={1.1} fill="rgba(255,255,255,0.6)" />

          {/* Happy Smile & Pink Tongue */}
          <path d="M 11 8 Q 17 13 21 8" fill="none" stroke="#f5d7c4" strokeWidth={1.7} strokeLinecap="round" />
          <motion.path
            d="M 14.5 10 C 14.5 16.5, 20 16.5, 20 10 Z"
            fill="#ff7aa2"
            stroke={INK}
            strokeWidth={1.7}
            animate={{ scaleY: [1, 1.15, 1] }}
            transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "17px 10px" }}
          />

          {/* Glossy Webkinz Eyes with Cute Blink */}
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.92, 0.95, 0.98, 1] }}
            style={{ transformOrigin: "8px -5px" }}
          >
            <circle cx={5.5} cy={-4.5} r={4.1} fill={INK} />
            <circle cx={4.4} cy={-5.9} r={1.5} fill="#ffffff" />
            <circle cx={16.5} cy={-5.5} r={3.6} fill={INK} />
            <circle cx={15.6} cy={-6.7} r={1.3} fill="#ffffff" />
          </motion.g>
          <path d="M 1 -11 Q 5.5 -14 9.5 -11" fill="none" stroke="#6b3214" strokeWidth={2} strokeLinecap="round" />
        </g>

        {/* Subtle Discovery Pin Beside Django */}
        <g transform="translate(46, -24)" pointerEvents="none">
          {!isDiscovered && !active ? (
            <motion.circle
              r={11}
              fill={meta.accent}
              opacity={0.32}
              animate={{ scale: [1, 1.8, 1], opacity: [0.45, 0, 0.45] }}
              transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : null}
          <circle
            r={isDiscovered ? 6.5 : 8}
            fill={isDiscovered ? "#ffffff" : meta.accent}
            stroke={INK}
            strokeWidth={2.2}
          />
          {isDiscovered ? (
            <path
              d="M -3 0.2 L -0.7 2.4 L 3.2 -2"
              fill="none"
              stroke={meta.accent}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <circle r={2.6} fill="#ffffff" />
          )}
        </g>
      </motion.g>

      {/* Treat / Pet Heart Burst Effect! */}
      {treatBurstKey > 0 ? (
        <g key={treatBurstKey} pointerEvents="none">
          {[
            { dx: -24, dy: -82, color: "#ff5d8f", char: "♥" },
            { dx: 8, dy: -98, color: "#fbbf24", char: "★" },
            { dx: 34, dy: -80, color: "#38bdf8", char: "♥" },
          ].map((p, idx) => (
            <motion.text
              key={idx}
              x={10}
              y={-58}
              textAnchor="middle"
              fontSize={18}
              fill={p.color}
              stroke={INK}
              strokeWidth={0.8}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x: p.dx, y: p.dy + 58, scale: 1.25, opacity: 0 }}
              transition={{ duration: 0.85, ease: "easeOut" }}
            >
              {p.char}
            </motion.text>
          ))}
        </g>
      ) : null}

      {/* Speech Bubble */}
      <AnimatePresence>
        {speech ? (
          <motion.g
            key={speech}
            transform="translate(14, -84)"
            initial={{ opacity: 0, scale: 0.65, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -6 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            pointerEvents="none"
          >
            <rect x={-64} y={-26} width={128} height={30} rx={15} fill="#ffffff" stroke={INK} strokeWidth={2.4} />
            <polygon points="-5,4 5,4 0,12" fill="#ffffff" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
            <rect x={-8} y={-2} width={16} height={6} fill="#ffffff" />
            <text
              x={0}
              y={-7}
              textAnchor="middle"
              fill={INK}
              fontSize={13}
              fontWeight={700}
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              {speech}
            </text>
          </motion.g>
        ) : null}
      </AnimatePresence>
    </g>
  );
}
