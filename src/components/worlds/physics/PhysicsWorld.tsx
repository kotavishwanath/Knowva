"use client";

import { WorldShell, type Activity } from "@/components/play/WorldShell";
import type { AgeTier } from "@/lib/tiers";
import type { Region } from "@/lib/regions";
import { DropIt } from "./DropIt";
import { TiltRoll } from "./TiltRoll";
import { Seesaw } from "./Seesaw";
import { CircuitBuilder } from "./CircuitBuilder";
import { Skatepark } from "./Skatepark";
import { CarBraking } from "./CarBraking";
import { EscapeVelocity } from "./EscapeVelocity";
import { TricksLab } from "@/components/play/TricksLab";
import { PHYSICS_TRICKS } from "@/lib/physics-tricks";

export function PhysicsWorld({ tier, region }: { tier: AgeTier; region: Region }) {
  const activities: Activity[] = [
    {
      id: "tricks",
      title: "Memory Tricks",
      emoji: "🧠",
      conceptId: "physics-tricks",
      lenses: ["sprouts", "explorers", "builders", "masters"],
      render: ({ lens }) => <TricksLab lens={lens} tricks={PHYSICS_TRICKS} conceptId="physics-tricks" title="Physics tricks" />,
    },
    { id: "drop", title: "Drop It!", emoji: "🪶", conceptId: "gravity-falling", lenses: ["sprouts"], render: () => <DropIt /> },
    { id: "tilt", title: "Tilt & Roll", emoji: "⚽", conceptId: "gravity-falling", lenses: ["sprouts"], render: () => <TiltRoll /> },
    { id: "seesaw", title: "Seesaw Balance", emoji: "⚖️", conceptId: "balance-moments", lenses: ["explorers", "builders"], render: ({ lens }) => <Seesaw lens={lens} /> },
    { id: "skatepark", title: "Skatepark Energy", emoji: "🛹", conceptId: "energy-conversion", lenses: ["builders"], render: ({ lens }) => <Skatepark lens={lens} /> },
    { id: "braking", title: "Car Braking X-Ray", emoji: "🚗", conceptId: "forces-braking", lenses: ["masters"], render: () => <CarBraking /> },
    { id: "orbits", title: "Escape Velocity", emoji: "🚀", conceptId: "escape-velocity", lenses: ["masters"], render: () => <EscapeVelocity /> },
    {
      id: "circuit",
      title: "Bedroom Circuit",
      emoji: "💡",
      conceptId: "circuits",
      lenses: ["explorers", "builders", "masters"],
      render: ({ lens, region: r }) => <CircuitBuilder lens={lens} region={r} />,
    },
  ];
  return <WorldShell world="physics" tier={tier} region={region} activities={activities} />;
}
