"use client";

import React from "react";
import dynamic from "next/dynamic";

const ApartmentWorld3D = dynamic(
  () => import("./ApartmentWorld3D").then((m) => m.ApartmentWorld3D),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-[100dvh] w-full flex-col items-center justify-center gap-3 bg-[#b5e3fc] text-[#231c33]"
        style={{ fontFamily: "var(--font-display), sans-serif" }}
      >
        <div className="rounded-full border-[2.5px] border-[#231c33] bg-white px-5 py-2.5 text-sm font-bold shadow-[0_4px_0_#231c33]">
          Opening Jake&apos;s NYC Apartment…
        </div>
      </div>
    ),
  }
);

export function ApartmentWorld3DWrapper({ classicSlot }: { classicSlot: React.ReactNode }) {
  return <ApartmentWorld3D classicSlot={classicSlot} />;
}
