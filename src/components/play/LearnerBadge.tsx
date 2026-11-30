import Link from "next/link";
import { getProfile } from "@/lib/session";
import { TIERS } from "@/lib/tiers";
import { REGION_INFO } from "@/lib/regions";
import { signOut } from "@/app/actions/learner";
import { TierSwitcher } from "./TierSwitcher";

export async function LearnerBadge() {
  const profile = await getProfile();
  if (!profile) {
    return (
      <Link href="/start" className="btn btn-sun py-2 text-base">
        Start playing
      </Link>
    );
  }
  const tier = TIERS[profile.tier];
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl bg-paper px-3 py-2 font-bold ring-2 ring-ink/10">
        <span className={`chip ${tier.accent} px-2 py-0.5`}>{tier.emoji}</span>
        <span className="max-w-[10rem] truncate">{profile.nickname}</span>
        <span aria-hidden>{REGION_INFO[profile.region].flag}</span>
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-72 space-y-3 rounded-3xl bg-paper p-4 shadow-xl ring-2 ring-ink/10">
        <p className="label">Default lens</p>
        <TierSwitcher current={profile.tier} />
        <form action={signOut}>
          <button type="submit" className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-ink-soft hover:bg-cream">
            Switch explorer / sign out
          </button>
        </form>
      </div>
    </details>
  );
}
