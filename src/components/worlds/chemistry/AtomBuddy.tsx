import type { ElementInfo } from "@/lib/chemistry/elements";

function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

const KIND_LABEL: Record<ElementInfo["kind"], string> = {
  giver: "spare",
  taker: "missing",
  sharer: "sharing",
  noble: "full",
  mystery: "unknown",
};

/**
 * An element drawn as a “magnetic LEGO character”: spare valence electrons are
 * filled hands, missing electrons are empty dashed hands, sharers are half-filled.
 */
export function AtomBuddy({ el, size = 72, highlight = false, ion = false, hideHands = false }: { el: ElementInfo; size?: number; highlight?: boolean; ion?: boolean; hideHands?: boolean }) {
  const r = 22;
  const c = 40;
  const hands = Array.from({ length: el.hands }, (_, i) => {
    const angle = (-90 + (360 / el.hands) * i + (el.hands === 1 ? 90 : 0)) * (Math.PI / 180);
    return { x: c + Math.cos(angle) * (r + 10), y: c + Math.sin(angle) * (r + 10), ax: c + Math.cos(angle) * r, ay: c + Math.sin(angle) * r };
  });
  const textColor = isLight(el.color) ? "#1f1640" : "#ffffff";

  return (
    <svg viewBox="0 0 80 80" width={size} height={size} role="img" aria-label={`${el.name}: ${el.hands > 0 ? `${el.hands} ${KIND_LABEL[el.kind]} electron${el.hands > 1 ? "s" : ""}` : `${KIND_LABEL[el.kind]} hands`}`}>
      {el.kind === "noble" && <circle cx={c} cy={c} r={r + 9} fill="none" stroke="#c084fc" strokeWidth={3} strokeDasharray="2 4" />}
      {el.kind === "mystery" && <text x={c + 22} y={c - 18} fontSize={14} fontWeight={800} fill="#4b4370">?</text>}
      {(hideHands || (ion && el.kind === "giver") ? [] : hands).map((h, i) => (
        <g key={i}>
          <line x1={h.ax} y1={h.ay} x2={h.x} y2={h.y} stroke="#1f1640" strokeWidth={2.5} strokeLinecap="round" />
          {el.kind === "giver" && <circle cx={h.x} cy={h.y} r={5} fill="#ffc93c" stroke="#1f1640" strokeWidth={2} />}
          {el.kind === "taker" && (ion ? <circle cx={h.x} cy={h.y} r={5} fill="#ffc93c" stroke="#1f1640" strokeWidth={2} /> : <circle cx={h.x} cy={h.y} r={5} fill="#fff" stroke="#1f1640" strokeWidth={2} strokeDasharray="3 2" />)}
          {el.kind === "sharer" && (
            <>
              <circle cx={h.x} cy={h.y} r={5} fill="#fff" stroke="#1f1640" strokeWidth={2} />
              <path d={`M ${h.x - 5} ${h.y} A 5 5 0 0 0 ${h.x + 5} ${h.y} Z`} fill="#ffc93c" />
            </>
          )}
        </g>
      ))}
      <circle cx={c} cy={c} r={r} fill={el.color} stroke={highlight ? "#ff4f81" : "#1f1640"} strokeWidth={highlight ? 4 : 2.5} />
      <circle cx={c - 7} cy={c - 5} r={2.4} fill="#1f1640" />
      <circle cx={c + 7} cy={c - 5} r={2.4} fill="#1f1640" />
      <text x={c} y={c + 11} textAnchor="middle" fontSize={el.symbol.length > 1 ? 11 : 13} fontWeight={800} fill={textColor} fontFamily="var(--font-fredoka)">
        {el.symbol}
      </text>
    </svg>
  );
}
