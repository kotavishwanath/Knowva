import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/session";
import { PhysicsWorld } from "@/components/worlds/physics/PhysicsWorld";
import { WorldSkeleton } from "@/components/play/WorldSkeleton";

export const metadata: Metadata = { title: "Everyday Mechanics" };

export default function PhysicsPage() {
  return (
    <Suspense fallback={<WorldSkeleton />}>
      <Physics />
    </Suspense>
  );
}

async function Physics() {
  const profile = await requireProfile();
  return <PhysicsWorld tier={profile.tier} region={profile.region} />;
}
