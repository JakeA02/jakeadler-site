import { Suspense } from "react";
import { ApartmentLoadingCurtain } from "@/components/apartment3d/ApartmentLoadingCurtain";
import { ApartmentWorld3DWrapper } from "@/components/apartment3d/ApartmentWorld3DWrapper";
import { Contact } from "@/components/sections/Contact";
import { Founder } from "@/components/sections/Founder";
import { Hero } from "@/components/sections/Hero";
import { Personal } from "@/components/sections/Personal";
import { Writer } from "@/components/sections/Writer";
import { SideProjects } from "@/components/SideProjects";

export default function Home() {
  const classicPortfolio = (
    <main>
      <Hero />
      <Founder />
      <SideProjects />
      <Suspense fallback={null}>
        <Writer />
      </Suspense>
      <Personal />
      <Contact />
    </main>
  );

  return (
    <Suspense
      fallback={
        <ApartmentLoadingCurtain
          progress={14}
          statusLabel="Unlocking Jake's NYC Apartment…"
        />
      }
    >
      <ApartmentWorld3DWrapper classicSlot={classicPortfolio} />
    </Suspense>
  );
}
