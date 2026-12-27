"use client";

import dynamic from "next/dynamic";

const QcGridScene = dynamic(
  () => import("./QcGridScene").then((m) => m.QcGridScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#eef5fb] text-sm font-bold text-[#231c33]">
        Loading Webkinz-Flash 3D Asset QC Grid…
      </div>
    ),
  }
);

export function QcGridWrapper() {
  return <QcGridScene />;
}
