"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { switchTier } from "@/app/actions/learner";
import { AGE_TIERS, TIERS, type AgeTier } from "@/lib/tiers";

export function TierSwitcher({ current }: { current: AgeTier }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="grid grid-cols-2 gap-2">
      {AGE_TIERS.map((t) => (
        <button
          key={t}
          type="button"
          disabled={pending}
          aria-pressed={current === t}
          onClick={(e) => {
            // Close the profile menu, then reload the page in the new lens.
            e.currentTarget.closest("details")?.removeAttribute("open");
            start(async () => {
              await switchTier(t);
              router.refresh();
            });
          }}
          className={`rounded-xl px-2 py-2 text-sm font-bold transition ${
            current === t ? "bg-ink text-white" : "bg-cream hover:bg-sun/40"
          }`}
        >
          {TIERS[t].emoji} {TIERS[t].name}
        </button>
      ))}
    </div>
  );
}
