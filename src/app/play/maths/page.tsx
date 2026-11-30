import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/session";
import { MathsWorld } from "@/components/worlds/maths/MathsWorld";
import { WorldSkeleton } from "@/components/play/WorldSkeleton";

export const metadata: Metadata = { title: "Visual & Tangibles" };

export default function MathsPage() {
  return (
    <Suspense fallback={<WorldSkeleton />}>
      <Maths />
    </Suspense>
  );
}

async function Maths() {
  const profile = await requireProfile();
  return <MathsWorld tier={profile.tier} region={profile.region} />;
}
