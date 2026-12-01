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
import { FloatSink } from "./FloatSink";
import { ShadowLab } from "./ShadowLab";
import { MagnetLab } from "./MagnetLab";
import { PendulumLab } from "./PendulumLab";
import { SoundWaves } from "./SoundWaves";
import { TricksLab } from "@/components/play/TricksLab";
import { PHYSICS_TRICKS } from "@/lib/physics-tricks";
import { LightBender } from "./LightBender";
import { PressureLab } from "./PressureLab";
import { HalfLifeLab } from "./HalfLifeLab";
import { ElectromagnetLab } from "./ElectromagnetLab";
import { HeatLab } from "./HeatLab";
import { TutorialMode } from "@/components/play/TutorialMode";
import { TUTORIALS } from "@/lib/tutorials";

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
    {
      id: "tutorial-pendulum",
      title: "Step-by-Step: Pendulum Period",
      emoji: "🕰️",
      conceptId: "pendulum",
      lenses: ["masters"],
      render: () => <TutorialMode tutorial={TUTORIALS["pendulum-period"]} />,
    },
    { id: "drop", title: "Drop It!", emoji: "🪶", conceptId: "gravity-falling", lenses: ["sprouts"], render: () => <DropIt /> },
    { id: "tilt", title: "Tilt & Roll", emoji: "⚽", conceptId: "gravity-falling", lenses: ["sprouts"], render: () => <TiltRoll /> },
    { id: "float", title: "Float or Sink", emoji: "🛁", conceptId: "floating-density", lenses: ["sprouts", "explorers", "builders"], render: ({ lens }) => <FloatSink lens={lens} /> },
    { id: "shadows", title: "Shadow Puppets", emoji: "🔦", conceptId: "light-shadows", lenses: ["sprouts", "explorers"], render: ({ lens }) => <ShadowLab lens={lens} /> },
    { id: "magnets", title: "Magnet Lab", emoji: "🧲", conceptId: "magnets", lenses: ["sprouts", "explorers"], render: ({ lens }) => <MagnetLab lens={lens} /> },
    { id: "sound", title: "Sound Studio", emoji: "🎵", conceptId: "waves-sound", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <SoundWaves lens={lens} /> },
    { id: "pendulum", title: "Pendulum Lab", emoji: "🕰️", conceptId: "pendulum", lenses: ["builders", "masters"], render: ({ lens }) => <PendulumLab lens={lens} /> },
    { id: "seesaw", title: "Seesaw Balance", emoji: "⚖️", conceptId: "balance-moments", lenses: ["explorers", "builders"], render: ({ lens }) => <Seesaw lens={lens} /> },
    { id: "skatepark", title: "Skatepark Energy", emoji: "🛹", conceptId: "energy-conversion", lenses: ["builders"], render: ({ lens }) => <Skatepark lens={lens} /> },
    { id: "braking", title: "Car Braking X-Ray", emoji: "🚗", conceptId: "forces-braking", lenses: ["masters"], render: () => <CarBraking /> },
    { id: "orbits", title: "Escape Velocity", emoji: "🚀", conceptId: "escape-velocity", lenses: ["masters"], render: () => <EscapeVelocity /> },
    { id: "light", title: "Light Bender", emoji: "🌈", conceptId: "refraction-spectrum", lenses: ["sprouts", "explorers", "builders", "masters"], render: ({ lens }) => <LightBender lens={lens} /> },
    { id: "pressure", title: "Pressure Lab", emoji: "🥾", conceptId: "pressure", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <PressureLab lens={lens} /> },
    { id: "electromagnet", title: "Electromagnet Lab", emoji: "🧲", conceptId: "electromagnetism", lenses: ["builders", "masters"], render: ({ lens }) => <ElectromagnetLab lens={lens} /> },
    { id: "heat", title: "Heat Lab", emoji: "🌡️", conceptId: "thermal-physics", lenses: ["builders", "masters"], render: ({ lens }) => <HeatLab lens={lens} /> },
    { id: "half-life", title: "Half-Life Lab", emoji: "☢️", conceptId: "radioactivity", lenses: ["builders", "masters"], render: ({ lens }) => <HalfLifeLab lens={lens} /> },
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
