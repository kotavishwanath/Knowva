import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/session";
import { listDiscoveries } from "@/lib/progress";
import { safe } from "@/lib/safe";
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
  const discoveries = await safe(listDiscoveries(profile.id), [], "discoveries");
  return <ChemistryWorld tier={profile.tier} region={profile.region} discoveries={discoveries} />;
}
