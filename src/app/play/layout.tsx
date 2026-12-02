import { Suspense, type ReactNode } from "react";
import { Logo } from "@/components/site/Logo";
import { MasteryProvider } from "@/components/play/MasteryProvider";
import { ProgressLearner, ProgressProvider } from "@/components/play/ProgressProvider";
import { LearnerBadge } from "@/components/play/LearnerBadge";
import { PlayNav, PlayNavFallback } from "@/components/play/PlayNav";
import { getProfile } from "@/lib/session";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return (
    <ProgressProvider>
      <Suspense fallback={null}>
        <BindLearner />
      </Suspense>
      <MasteryProvider>
        <header className="sticky top-0 z-30 border-b-2 border-ink/10 bg-cream/85 backdrop-blur" style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:py-3">
            <Logo href="/play" />
            <Suspense fallback={<PlayNavFallback variant="top" />}>
              <PlayNav variant="top" />
            </Suspense>
            <div className="ml-auto min-w-0">
              <Suspense fallback={<div className="kv-skeleton"><div className="h-10 w-28 animate-pulse rounded-2xl bg-ink/10 sm:w-40" /></div>}>
                <LearnerBadge />
              </Suspense>
            </div>
          </div>
        </header>
        <main className="pb-nav mx-auto w-full max-w-6xl flex-1 px-4 pt-4 sm:pt-6">{children}</main>
        <Suspense fallback={<PlayNavFallback variant="bottom" />}>
          <PlayNav variant="bottom" />
        </Suspense>
      </MasteryProvider>
    </ProgressProvider>
  );
}

/** Reads the learner cookie inside <Suspense>, so the /play shell can still be prerendered. */
async function BindLearner() {
  const profile = await getProfile();
  return <ProgressLearner id={profile?.id ?? null} />;
}
