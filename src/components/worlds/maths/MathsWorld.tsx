"use client";

import { WorldShell, type Activity } from "@/components/play/WorldShell";
import type { AgeTier } from "@/lib/tiers";
import type { Region } from "@/lib/regions";
import { NumberBlocks } from "./NumberBlocks";
import { PizzaFractions } from "./PizzaFractions";
import { DiscountDetective } from "./DiscountDetective";
import { LemonadeEmpire } from "./LemonadeEmpire";
import { ShapeHunt } from "./ShapeHunt";
import { MirrorSymmetry } from "./MirrorSymmetry";
import { LaserLab } from "./LaserLab";
import { BridgeTrig } from "./BridgeTrig";
import { PatternTrain } from "./PatternTrain";
import { ClockShop } from "./ClockShop";
import { TreasureMap } from "./TreasureMap";
import { BalanceScale } from "./BalanceScale";
import { DiceLab } from "./DiceLab";
import { TricksLab } from "@/components/play/TricksLab";
import { MATHS_TRICKS } from "@/lib/maths-tricks";

export function MathsWorld({ tier, region }: { tier: AgeTier; region: Region }) {
  const activities: Activity[] = [
    {
      id: "tricks",
      title: "Speed Tricks",
      emoji: "🧠",
      conceptId: "mental-maths-tricks",
      lenses: ["sprouts", "explorers", "builders", "masters"],
      render: ({ lens }) => <TricksLab lens={lens} tricks={MATHS_TRICKS} conceptId="mental-maths-tricks" title="Speed tricks" />,
    },
    { id: "blocks", title: "Number Blocks", emoji: "🧱", conceptId: "counting-composing", lenses: ["sprouts", "explorers"], render: () => <NumberBlocks /> },
    { id: "shapes", title: "Shape Hunt", emoji: "🔺", conceptId: "shapes-everyday", lenses: ["sprouts"], render: () => <ShapeHunt /> },
    { id: "patterns", title: "Pattern Train", emoji: "🚂", conceptId: "patterns-sequences", lenses: ["sprouts", "explorers", "builders"], render: ({ lens }) => <PatternTrain lens={lens} /> },
    { id: "clock", title: "Clock Shop", emoji: "🕰️", conceptId: "telling-time", lenses: ["sprouts", "explorers"], render: ({ lens }) => <ClockShop lens={lens} /> },
    { id: "treasure", title: "Treasure Map", emoji: "🗺️", conceptId: "coordinates", lenses: ["explorers", "builders", "masters"], render: ({ lens }) => <TreasureMap lens={lens} /> },
    { id: "pizza", title: "Pizza Party", emoji: "🍕", conceptId: "fractions-sharing", lenses: ["explorers", "builders"], render: ({ lens }) => <PizzaFractions lens={lens} /> },
    { id: "symmetry", title: "Mirror Symmetry", emoji: "🦋", conceptId: "symmetry", lenses: ["explorers", "builders"], render: ({ lens }) => <MirrorSymmetry lens={lens} /> },
    { id: "laser", title: "Laser Angles", emoji: "🔦", conceptId: "angles-reflection", lenses: ["builders", "masters"], render: ({ lens }) => <LaserLab lens={lens} /> },
    { id: "discount", title: "Discount Detective", emoji: "🕵️", conceptId: "percentages", lenses: ["builders", "masters"], render: ({ lens, region: r }) => <DiscountDetective lens={lens} region={r} /> },
    { id: "balance", title: "Balance Scale", emoji: "⚖️", conceptId: "algebra-balance", lenses: ["builders", "masters"], render: ({ lens }) => <BalanceScale lens={lens} /> },
    { id: "dice", title: "Dice Lab", emoji: "🎲", conceptId: "probability", lenses: ["builders", "masters"], render: ({ lens }) => <DiceLab lens={lens} /> },
    { id: "lemonade", title: "Lemonade Empire", emoji: "🍋", conceptId: "quadratic-optimisation", lenses: ["masters"], render: ({ region: r }) => <LemonadeEmpire region={r} /> },
    { id: "bridge", title: "Bridge Builder", emoji: "🌉", conceptId: "trigonometry", lenses: ["masters"], render: () => <BridgeTrig /> },
  ];
  return <WorldShell world="maths" tier={tier} region={region} activities={activities} />;
}
