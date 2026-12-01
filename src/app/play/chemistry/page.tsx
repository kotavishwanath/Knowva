import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/session";
import { ChemistryWorld } from "@/components/worlds/chemistry/ChemistryWorld";
import { WorldSkeleton } from "@/components/play/WorldSkeleton";

export const metadata: Metadata = { title: "Real-Life Alchemy" };

export default function ChemistryPage() {
  return (
    <Suspense fallback={<WorldSkeleton />}>
      <Chemistry />
    </Suspense>
  );
}

async function Chemistry() {
  const profile = await requireProfile();
  // Discoveries now come from the client progress store (ChemistryWorld
  // reads them there), so this page no longer waits on a server read.
  return <ChemistryWorld tier={profile.tier} region={profile.region} />;
}
