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
import { CountFeed } from "./CountFeed";
import { SortingParty } from "./SortingParty";
import { DataDetective } from "./DataDetective";
import { CornerShop } from "./CornerShop";
import { GardenDesigner } from "./GardenDesigner";
import { SmoothieBar } from "./SmoothieBar";
import { GraphStudio } from "./GraphStudio";
import { SnackShop } from "./SnackShop";
import { PowerLab } from "./PowerLab";
import { VectorVoyage } from "./VectorVoyage";
import { TutorialMode } from "@/components/play/TutorialMode";
import { TUTORIALS } from "@/lib/tutorials";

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
    {
      id: "tutorial-derivative",
      title: "Step-by-Step: Derivatives",
      emoji: "📐",
      conceptId: "quadratic-optimisation",
      lenses: ["masters"],
      render: () => <TutorialMode tutorial={TUTORIALS["derivative-x2"]} />,
    },
    { id: "blocks", title: "Number Blocks", emoji: "🧱", conceptId: "counting-composing", lenses: ["sprouts", "explorers"], render: () => <NumberBlocks /> },
    { id: "count", title: "Count & Feed", emoji: "🐶", conceptId: "counting-to-ten", lenses: ["sprouts"], render: () => <CountFeed /> },
    { id: "sorting", title: "Sorting Party", emoji: "🧺", conceptId: "sorting-matching", lenses: ["sprouts"], render: () => <SortingParty /> },
    { id: "data", title: "Data Detective", emoji: "📊", conceptId: "data-handling", lenses: ["sprouts", "explorers", "builders", "masters"], render: ({ lens }) => <DataDetective lens={lens} /> },
    { id: "shop", title: "Corner Shop", emoji: "🏪", conceptId: "measures-money", lenses: ["sprouts", "explorers", "builders"], render: ({ lens }) => <CornerShop lens={lens} /> },
    { id: "garden", title: "Garden Designer", emoji: "🌱", conceptId: "area-perimeter", lenses: ["explorers", "builders"], render: ({ lens }) => <GardenDesigner lens={lens} /> },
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
    { id: "smoothie", title: "Smoothie Bar", emoji: "🥤", conceptId: "ratio-proportion", lenses: ["builders", "masters"], render: ({ lens }) => <SmoothieBar lens={lens} /> },
    { id: "graphs", title: "Graph Studio", emoji: "📈", conceptId: "graphs-functions", lenses: ["builders", "masters"], render: ({ lens }) => <GraphStudio lens={lens} /> },
    { id: "snack", title: "Snack Shop Puzzle", emoji: "🧾", conceptId: "simultaneous-equations", lenses: ["masters"], render: () => <SnackShop /> },
    { id: "powers", title: "Power Lab", emoji: "⚡", conceptId: "indices-surds", lenses: ["masters"], render: () => <PowerLab /> },
    { id: "vectors", title: "Vector Voyage", emoji: "⛵", conceptId: "vectors", lenses: ["masters"], render: () => <VectorVoyage /> },
    { id: "lemonade", title: "Lemonade Empire", emoji: "🍋", conceptId: "quadratic-optimisation", lenses: ["masters"], render: ({ region: r }) => <LemonadeEmpire region={r} /> },
    { id: "bridge", title: "Bridge Builder", emoji: "🌉", conceptId: "trigonometry", lenses: ["masters"], render: () => <BridgeTrig /> },
  ];
  return <WorldShell world="maths" tier={tier} region={region} activities={activities} />;
}
