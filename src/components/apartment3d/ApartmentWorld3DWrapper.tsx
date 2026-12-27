"use client";

import React from "react";
import dynamic from "next/dynamic";
import { ApartmentLoadingCurtain } from "./ApartmentLoadingCurtain";

const ApartmentWorld3D = dynamic(
  () => import("./ApartmentWorld3D").then((m) => m.ApartmentWorld3D),
  {
    ssr: false,
    loading: () => (
      <ApartmentLoadingCurtain
        progress={20}
        statusLabel="Unlocking Jake's NYC Apartment…"
      />
    ),
  }
);

export function ApartmentWorld3DWrapper({ classicSlot }: { classicSlot: React.ReactNode }) {
  return <ApartmentWorld3D classicSlot={classicSlot} />;
}
