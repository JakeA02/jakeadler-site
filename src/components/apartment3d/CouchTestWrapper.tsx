"use client";

import dynamic from "next/dynamic";

const CouchTestScene = dynamic(
  () => import("./CouchTestScene").then((m) => m.CouchTestScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#bae4fc] text-sm font-bold text-[#261E35]">
        Loading 3D Couch Test…
      </div>
    ),
  }
);

export function CouchTestWrapper() {
  return <CouchTestScene />;
}
