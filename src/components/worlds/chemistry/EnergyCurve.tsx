import type { EnergyProfile } from "@/lib/chemistry/engine";

/** Reaction profile: reactants → activation hill → products, with an optional catalysed path. */
export function EnergyCurve({ profile, catalysed }: { profile: EnergyProfile; catalysed: boolean }) {
  const W = 320;
  const H = 190;
  const base = 120;
  const exo = profile.deltaH < 0;
  const dh = Math.sign(profile.deltaH) * Math.min(70, Math.max(18, Math.abs(profile.deltaH) / 18));
  const yProd = base - dh;
  const peak = (a: number) => Math.min(base, yProd) - 14 - (a / 190) * 70;
  const path = (a: number) =>
    `M 20 ${base} L 85 ${base} C 115 ${base} 125 ${peak(a)} 160 ${peak(a)} C 195 ${peak(a)} 205 ${yProd} 235 ${yProd} L 300 ${yProd}`;

  return (
    <figure className="rounded-2xl bg-cream p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Energy profile, ΔH = ${profile.deltaH} kJ/mol`}>
        <line x1={14} y1={10} x2={14} y2={H - 14} stroke="#4b4370" strokeWidth={1.5} />
        <line x1={14} y1={H - 14} x2={W - 6} y2={H - 14} stroke="#4b4370" strokeWidth={1.5} />
        <text x={18} y={18} fontSize={10} fill="#4b4370">Energy</text>
        <text x={W - 70} y={H - 3} fontSize={10} fill="#4b4370">Reaction →</text>
        <path d={path(profile.activation)} fill="none" stroke="#8b5cf6" strokeWidth={3} />
        {catalysed && (
          <path d={path(profile.catalysedActivation)} fill="none" stroke="#2fbf71" strokeWidth={2.5} strokeDasharray="6 4" />
        )}
        <line x1={250} y1={base} x2={300} y2={base} stroke="#4b4370" strokeDasharray="3 3" />
        <line x1={275} y1={base} x2={275} y2={yProd} stroke={exo ? "#ff4f81" : "#3a8dff"} strokeWidth={2} markerEnd="url(#arrow)" />
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={5} markerHeight={5} orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={exo ? "#ff4f81" : "#3a8dff"} />
          </marker>
        </defs>
        <text x={30} y={base - 6} fontSize={10} fill="#1f1640">Reactants</text>
        <text x={238} y={yProd - 6} fontSize={10} fill="#1f1640">Products</text>
        <text x={135} y={peak(profile.activation) - 6} fontSize={10} fill="#5b21b6">Eₐ</text>
      </svg>
      <figcaption className="mt-1 text-xs">
        <strong>ΔH = {profile.deltaH > 0 ? "+" : "−"}{Math.abs(profile.deltaH)} kJ/mol</strong> ·{" "}
        {exo ? "Exothermic — energy released to the surroundings 🔥" : "Endothermic — energy absorbed from the surroundings ❄️"}
        {catalysed && <span className="text-leaf-ink"> · Dashed: catalyst lowers Eₐ</span>}
      </figcaption>
    </figure>
  );
}
