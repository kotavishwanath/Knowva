"use client";

import { useEffect, useMemo, useState } from "react";
import { ELEMENTS, type ElementSymbol } from "@/lib/chemistry/elements";
import { expandFormula } from "@/lib/chemistry/atoms";
import type { Recipe } from "@/lib/chemistry/recipes";

function atomsFor(recipe: Recipe): ElementSymbol[] {
  return expandFormula(recipe.formula, 14) ?? [...recipe.elements, ...recipe.elements].slice(0, 10);
}

/** 3-D molecule: a .glb from Vercel Blob via <model-viewer>, or a CSS 3-D ball cloud. */
export function MoleculeView({ recipe, modelUrl }: { recipe: Recipe; modelUrl: string | null }) {
  const [viewerReady, setViewerReady] = useState(false);

  useEffect(() => {
    if (!modelUrl) return;
    let cancelled = false;
    import("@google/model-viewer")
      .then(() => !cancelled && setViewerReady(true))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [modelUrl]);

  const atoms = useMemo(() => atomsFor(recipe), [recipe]);

  if (modelUrl && viewerReady) {
    return (
      <model-viewer
        src={modelUrl}
        alt={`3D model of ${recipe.name}`}
        auto-rotate=""
        camera-controls=""
        shadow-intensity="1"
        style={{ width: "100%", height: 200, background: "transparent" }}
      />
    );
  }

  const n = atoms.length;
  return (
    <div className="grid h-[200px] place-items-center perspective-[700px]" aria-hidden>
      <div className="relative size-2 animate-spin-y transform-3d">
        {atoms.map((s, i) => {
          // Fibonacci sphere distribution
          const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2;
          const radius = Math.sqrt(1 - y * y);
          const theta = i * 2.39996;
          const R = 34 + n * 3;
          const x = Math.cos(theta) * radius * R;
          const z = Math.sin(theta) * radius * R;
          const el = ELEMENTS[s];
          const d = Math.min(44, 22 + el.number / 4);
          return (
            <span
              key={i}
              className="absolute grid place-items-center rounded-full text-[10px] font-black text-ink shadow-inner"
              style={{
                width: d,
                height: d,
                left: -d / 2,
                top: -d / 2,
                background: `radial-gradient(circle at 30% 30%, #fff, ${el.color} 55%)`,
                transform: `translate3d(${x}px, ${y * R}px, ${z}px)`,
              }}
            >
              {s}
            </span>
          );
        })}
      </div>
    </div>
  );
}
