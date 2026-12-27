"use client";

import React from "react";

type ApartmentLoadingCurtainProps = {
  /** 0..100 progress percentage */
  progress?: number;
  /** Short human-friendly loading step label */
  statusLabel?: string;
  /** When true, smoothly fades and scales away to materialize the apartment */
  exiting?: boolean;
};

/**
 * Shared Webkinz-Flash "materializing" loading curtain used across SSR fallback,
 * dynamic chunk loading, and WebGL texture/first-frame readiness so the user
 * NEVER sees a blank blue screen or pop-in walls.
 */
export function ApartmentLoadingCurtain({
  progress = 22,
  statusLabel = "Unlocking Jake's NYC Apartment…",
  exiting = false,
}: ApartmentLoadingCurtainProps) {
  const clamped = Math.max(8, Math.min(100, Math.round(progress)));

  return (
    <div
      aria-live="polite"
      aria-busy={!exiting}
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full items-center justify-center p-5 transition-all duration-500 ease-out ${
        exiting ? "pointer-events-none scale-[1.03] opacity-0" : "scale-100 opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 24%, #e2f5ff 0%, #b5e3fc 56%, #8ecdf7 100%)",
      }}
    >
      <div className="relative flex w-full max-w-[320px] flex-col items-center rounded-[28px] border-[3px] border-[#231c33] bg-[#fffdf7] px-6 py-6 text-center text-[#231c33] shadow-[0_10px_0_#231c33,0_22px_40px_rgba(24,18,43,0.22)]">
        {/* Cute Pure-SVG Isometric Room Icon (instant 0KB render) */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-[2.5px] border-[#231c33] bg-[#fef08a] shadow-[0_4px_0_#231c33]">
          <svg
            viewBox="0 0 64 64"
            className="h-11 w-11 animate-bounce"
            style={{ animationDuration: "1.9s" }}
            aria-hidden
          >
            {/* Isometric floor */}
            <polygon
              points="32,54 8,40 32,26 56,40"
              fill="#e6a868"
              stroke="#231c33"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Back-left brick wall */}
            <polygon
              points="8,40 8,20 32,6 32,26"
              fill="#e28761"
              stroke="#231c33"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Back-right cream wall */}
            <polygon
              points="32,26 32,6 56,20 56,40"
              fill="#fff3db"
              stroke="#231c33"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Mini navy couch */}
            <polygon
              points="32,44 21,38 31,32 42,38"
              fill="#2e4b8a"
              stroke="#231c33"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Sparkle star */}
            <circle cx="48" cy="12" r="3.2" fill="#38bdf8" stroke="#231c33" strokeWidth="1.8" />
          </svg>
        </div>

        <h1
          className="mt-4 text-xl font-bold tracking-tight text-[#231c33]"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          Jake&apos;s NYC Apartment
        </h1>

        <p className="mt-1 text-xs font-semibold text-[#5b536b]">{statusLabel}</p>

        {/* Glossy Webkinz Progress Track */}
        <div className="mt-4 h-4 w-full overflow-hidden rounded-full border-[2.5px] border-[#231c33] bg-[#ede8dd] p-0.5 shadow-[inset_0_2px_0_rgba(35,28,51,0.12)]">
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#22c55e] transition-[width] duration-300 ease-out"
            style={{ width: `${clamped}%` }}
          >
            <div
              aria-hidden
              className="absolute inset-x-1 top-0.5 h-1 rounded-full bg-white/45"
            />
          </div>
        </div>

        <p
          className="mt-2 text-[11px] font-bold text-[#6e667c]"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          {clamped}%
        </p>
      </div>
    </div>
  );
}
