"use client";

import dynamic from "next/dynamic";

const FlashCouchTest = dynamic(
  () => import("./FlashCouchTest").then((m) => m.FlashCouchTest),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#b5e3fc] text-sm font-bold text-[#231c33]">
        Loading Flash-Style 3D Couch…
      </div>
    ),
  }
);

export function FlashCouchWrapper() {
  return <FlashCouchTest />;
}
