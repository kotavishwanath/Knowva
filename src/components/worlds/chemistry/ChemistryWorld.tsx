"use client";

import { useMemo } from "react";
import { WorldShell, type Activity } from "@/components/play/WorldShell";
import type { AgeTier } from "@/lib/tiers";
import type { Region } from "@/lib/regions";
import { SunnyIce } from "./SunnyIce";
import { KitchenAlchemy } from "./KitchenAlchemy";
import { ReactionChamber } from "./ReactionChamber";
import { EquationBalancer } from "./EquationBalancer";
import { FlameLab } from "./FlameLab";
import { PhLab } from "./PhLab";
import { ReactionRace } from "./ReactionRace";
import { MoleculeBuilder } from "./MoleculeBuilder";
import { DissolveLab } from "./DissolveLab";
import { WaterCycle } from "./WaterCycle";
import { ParticleBox } from "./ParticleBox";
import { AtomBuilder } from "./AtomBuilder";
import { SeparationStation } from "./SeparationStation";
import { TricksLab } from "@/components/play/TricksLab";
import { CHEMISTRY_TRICKS } from "@/lib/chemistry-tricks";
import { PaintPots } from "./PaintPots";
import { ElectrolysisCell } from "./ElectrolysisCell";
import { CarbonChains } from "./CarbonChains";
import { EquilibriumSeesaw } from "./EquilibriumSeesaw";
import { MetalMine } from "./MetalMine";
import { AtmosphereMachine } from "./AtmosphereMachine";
import { useProgress } from "@/components/play/ProgressProvider";
import { TutorialMode } from "@/components/play/TutorialMode";
import { TUTORIALS } from "@/lib/tutorials";

export function ChemistryWorld({ tier, region }: { tier: AgeTier; region: Region }) {
  // Compounds discovered in the Reaction Chamber live in the client
  // progress store now — the same store the hub and /parents read — so a
  // compound found here is still found after navigating away and back.
  const progress = useProgress();
  const discovered = useMemo(() => new Set(Object.keys(progress.state.compounds)), [progress.state.compounds]);
  const onDiscover = (id: string) => {
    progress.recordCompound(id);
  };
  const chamber = (lens: AgeTier) => <ReactionChamber lens={lens} discovered={discovered} onDiscover={onDiscover} />;

  const activities: Activity[] = [
    {
      id: "tricks",
      title: "Memory Tricks",
      emoji: "🧠",
      conceptId: "chemistry-tricks",
      lenses: ["sprouts", "explorers", "builders", "masters"],
      render: ({ lens }) => <TricksLab lens={lens} tricks={CHEMISTRY_TRICKS} conceptId="chemistry-tricks" title="Chemistry tricks" />,
    },
    {
      id: "tutorial-moles",
      title: "Step-by-Step: Moles",
      emoji: "⚗️",
      conceptId: "balancing-equations",
      lenses: ["masters"],
      render: () => <TutorialMode tutorial={TUTORIALS["moles-carbon"]} />,
    },
    { id: "sunny-ice", title: "Sunny Ice", emoji: "🧊", conceptId: "states-of-matter", lenses: ["sprouts"], render: () => <SunnyIce /> },
    { id: "dissolve", title: "Dissolve Detective", emoji: "🥄", conceptId: "dissolving", lenses: ["sprouts", "explorers"], render: ({ lens }) => <DissolveLab lens={lens} /> },
    { id: "water-cycle", title: "Water Cycle Machine", emoji: "🌧️", conceptId: "water-cycle", lenses: ["sprouts", "explorers"], render: ({ lens }) => <WaterCycle lens={lens} /> },
    { id: "particles", title: "Particle Box", emoji: "🫧", conceptId: "particle-model", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <ParticleBox lens={lens} /> },
    { id: "separate", title: "Separation Station", emoji: "🫗", conceptId: "separating-mixtures", lenses: ["explorers", "builders"], render: ({ lens }) => <SeparationStation lens={lens} /> },
    { id: "atoms", title: "Atom Builder", emoji: "⚛️", conceptId: "atomic-structure", lenses: ["builders", "masters"], render: ({ lens }) => <AtomBuilder lens={lens} /> },
    { id: "forge", title: "The Atomic Forge", emoji: "⚗️", conceptId: "chemical-bonding", lenses: ["builders"], render: ({ lens }) => chamber(lens) },
    { id: "reactor", title: "Reaction Lab", emoji: "🔥", conceptId: "energy-changes", lenses: ["masters"], render: ({ lens }) => chamber(lens) },
    { id: "kitchen", title: "Kitchen Alchemy", emoji: "🍋", conceptId: "kitchen-reactions", lenses: ["explorers", "builders"], render: () => <KitchenAlchemy /> },
    { id: "ph", title: "pH Rainbow", emoji: "🌈", conceptId: "acids-bases-ph", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <PhLab lens={lens} /> },
    { id: "flame", title: "Flames & Fireworks", emoji: "🎆", conceptId: "flame-tests", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <FlameLab lens={lens} /> },
    { id: "race", title: "Reaction Race", emoji: "🏁", conceptId: "reaction-rates", lenses: ["builders", "masters"], render: ({ lens }) => <ReactionRace lens={lens} /> },
    { id: "molecules", title: "Molecule Builder", emoji: "🧬", conceptId: "molecular-shapes", lenses: ["masters"], render: () => <MoleculeBuilder /> },
    { id: "balancer", title: "Equation Balancer", emoji: "⚖️", conceptId: "balancing-equations", lenses: ["masters"], render: () => <EquationBalancer /> },
    { id: "paint", title: "Paint Pots", emoji: "🎨", conceptId: "colour-mixing", lenses: ["sprouts", "explorers"], render: ({ lens }) => <PaintPots lens={lens} /> },
    { id: "atmosphere", title: "Atmosphere Time Machine", emoji: "🌍", conceptId: "earth-atmosphere", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <AtmosphereMachine lens={lens} /> },
    { id: "metals", title: "Metal Mine", emoji: "⛏️", conceptId: "metals-extraction", lenses: ["builders", "masters"], render: ({ lens }) => <MetalMine lens={lens} /> },
    { id: "electrolysis", title: "Electrolysis Cell", emoji: "🔋", conceptId: "electrolysis", lenses: ["builders", "masters"], render: ({ lens }) => <ElectrolysisCell lens={lens} /> },
    { id: "organic", title: "Carbon Chains", emoji: "🛢️", conceptId: "organic-chemistry", lenses: ["builders", "masters"], render: ({ lens }) => <CarbonChains lens={lens} /> },
    { id: "equilibrium", title: "Equilibrium Seesaw", emoji: "⇌", conceptId: "equilibrium", lenses: ["masters"], render: () => <EquilibriumSeesaw /> },
  ];
  return <WorldShell world="chemistry" tier={tier} region={region} activities={activities} />;
}
